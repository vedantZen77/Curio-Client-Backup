/// <reference path="ASFBaseReelProvider.ts" />

module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for spinning reels
     */
    export class ASFSpinningReelProvider extends ASFBaseReelProvider {

        /**
         * The name of the data provider
         */
        public readonly name: string = "ASFSpinningReelProvider";

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of value to retrieve
         * @returns The value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case Zen.Slots.SlotData.INITIAL_SYMBOLS: {

                    // TODO : This should generate a hard error, forcing spinning reel games to use INITIAL_STATE above.
                    // For now, it warns and still technically works, at least until we have a spinning reel implementation.
                    zenDiagnostics.warn( "ASFSpinningReelProvider : SlotData.INITIAL_SYMBOLS should not be used; use SlotData.INITIAL_STATE" );

                    let reelState: Zen.Slots.IReelState = this.getInitialReelState( param );
                    if ( reelState !== undefined ) {
                        value = reelState.symbolList;
                    }
                    break;
                }

                case Zen.Slots.SlotData.FREE_SPINS_MULTIPLIER:
                    let slotData = ASFClient.getContainer<ASFSlotResult>( ASFCollection.SLOT_RESULTS );
                    value = ( Utilities.exists( slotData ) ) ? slotData.freeSpinMultiplier : undefined;
                    // console.log("Freespins Slot Data inside ASFSpinningReelProvider - ", slotData);
                    break;

                default:
                    value = super.getValue<T>( propertyName, param );
                    break;
            }

            return ( value as T );
        }

        /**
         * Provides the initial reel state
         * @param state The game state
         */
        protected getInitialReelState( state: string ): Zen.Slots.IReelState {
            let slotData = ASFClient.getContainer<ASFSlotResult>( ASFCollection.SLOT_RESULTS );
            if ( ( slotData !== undefined ) && ( slotData.visArea !== undefined ) ) {
                let reelState = new ASFReelState( this._config, slotData.visArea, slotData );
                return reelState;
            }
            return undefined;
        }

        /**
         * Provides the spin result
         * @param state The game state, as provided in the request. In spinning reels, this *should* be the actual game state.
         */
        protected getSpinResult( state: string ): Zen.Slots.ISpinResult {
            let slotData = ASFClient.getContainer<ASFSlotResult>( ASFCollection.SLOT_RESULTS );
            if ( slotData !== undefined ) {
                let gameState = this.getGameState();

                if ( gameState !== Zen.Slots.GameStates.STARTUP ) {
                    let result: ASFSpinResult;

                    result = new ASFSpinResult();

                    result.reelState = new ASFReelState( this._config, slotData.visArea, slotData );

                    if ( slotData.wins !== undefined ) {
                        for ( let sequence of slotData.wins.sequences ) {
                            // Check if it's relevant to the current game state
                            if ( sequence.gameStates !== undefined ) {
                                if ( sequence.gameStates.indexOf( gameState ) < 0 ) {
                                    sequence.sequenceType = ASFWinSequenceType.IGNORE;
                                }
                                delete sequence.gameStates;
                            }

                            // Pull feature-specific meta data
                            if ( Utilities.exists( sequence.metaData ) ) {
                                if ( sequence.metaData[gameState] !== undefined ) {
                                    sequence.metaData = sequence.metaData[gameState];
                                } else {
                                    sequence.metaData = sequence.metaData.ALL;
                                }
                            }
                            if ( Utilities.exists( sequence.metaData ) ) {
                                if ( Utilities.exists( sequence.metaData.freeSpinsAwarded ) ) {
                                    sequence.freeSpinsAwarded = Number( sequence.metaData.freeSpinsAwarded );
                                }
                                if ( Utilities.exists( sequence.metaData.sequenceType ) ) {
                                    sequence.sequenceType = sequence.metaData.sequenceType;
                                }
                            }

                            // If it's meant to be ignored, stop here
                            if ( sequence.sequenceType === ASFWinSequenceType.IGNORE ) {
                                continue;
                            }

                            // If no sequence is determined by config, figure it out
                            if ( ( sequence.sequenceType === undefined ) || ( sequence.sequenceType === ASFWinSequenceType.UNKNOWN ) ) {
                                if ( sequence.isFeatureTrigger ) {
                                    sequence.sequenceType = ASFWinSequenceType.FEATURE_TRIGGER;
                                } else {
                                    sequence.sequenceType = ASFWinSequenceType.STANDARD;
                                }
                            }

                            result.addSequence( sequence );
                        }
                    }

                    result.totalWinAmount = slotData.totalWinAmount;

                    if ( slotData && slotData.extraWins ) {
                        let extraWinCollection = slotData.extraWins;
                        result.extraWins = extraWinCollection.extraWins.slice();

                        result.winAmount += extraWinCollection.winAmount;
                    }

                    return result;
                }
            }
            return undefined;
        }
    }
}