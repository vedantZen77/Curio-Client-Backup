/// <reference path="ASFBaseReelProvider.ts" />

module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for cascading reels
     */
    export class ASFCascadeProvider extends ASFBaseReelProvider {

        /**
         * The name of the data provider
         */
        public readonly name: string = "ASFCascadeProvider";

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of value to retrieve
         * @param param Optional parameter
         * @returns The value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case Zen.Slots.SlotData.INITIAL_SYMBOLS: {
                    let reelState: Zen.Slots.IReelState = this.getInitialReelState( param );
                    if ( reelState !== undefined ) {
                        value = reelState.symbolList;
                    }
                    break;
                }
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
            let reelState: ASFReelState;

            if ( state === undefined ) {
                state = this.getGameState();
            }

            if ( state === Zen.Slots.GameStates.STARTUP ) {
                return undefined;
            }

            state = this.getCascadeGameState( state );

            const packetResponse = ASFClient.getContainer<ASFPacketResponse>( ASFCollection.PACKET_RESPONSE );
            const slotData = ASFClient.getContainer<ASFSlotResult>( ASFCollection.SLOT_RESULTS );
            const globalState = ASFClient.getContainer<ASFGlobalState>( ASFCollection.GLOBAL );

            if ( slotData !== undefined ) {
                let gameState = this.getCascadeGameState( this.getGameState() );
                let visArea: ASFVisibleArea;

                switch ( gameState ) {
                    case Zen.Slots.GameStates.BASE_GAME:
                    case Zen.Slots.GameStates.FREE_SPINS: {
                        if ( state === gameState ) {
                            // ASF special case where we're coming back from a bonus game and refresh
                            if (
                                ( globalState.frameworkState === ASFFrameworkState.BONUS_COMPLETE ) &&
                                slotData.bonusTriggerVisArea
                            ) {
                                visArea = slotData.bonusTriggerVisArea;
                            } else if ( slotData.reelSlide && slotData.reelSlide.steps ) {
                                visArea = slotData.reelSlide.steps[slotData.reelSlide.steps.length - 1].visArea;
                            } else {
                                visArea = slotData.visArea;
                            }

                            if ( visArea !== undefined ) {
                                reelState = new ASFReelState( this._config, visArea, slotData );
                            }
                        }
                        break;
                    }

                    case Zen.Slots.GameStates.FREE_SPINS_STARTED: {
                        if (
                            (
                                ( packetResponse && packetResponse.isRefreshPacket ) ||
                                ( state === Zen.Slots.GameStates.FREE_SPINS ) ||
                                ( state === Zen.Slots.GameStates.FREE_SPINS_STARTED )
                            ) &&
                            ( this._config.defaultState[Zen.Slots.GameStates.FREE_SPINS] !== undefined )
                        ) {
                            reelState = new ASFReelState( this._config, undefined, slotData );

                            let defaultConfig: ASFDefaultStateConfig = this._config.defaultState[Zen.Slots.GameStates.FREE_SPINS];
                            reelState.reelStops = defaultConfig.reelStops;
                            reelState.symbolList = defaultConfig.symbolList;
                            reelState.reelSet = reelState.nextReelSet = defaultConfig.reelSet;

                            // If not configured, generate the symbol list dynamically based on the stop positions.
                            if ( !Zen.Utilities.exists( reelState.symbolList ) ) {
                                reelState.symbolList = [];

                                let reelSet = this._config.getReelSet( reelState.reelSet );

                                // Obtain a visible area (any visible area) to use as a reference
                                // for the row count only.
                                let visibleAreaReference: ASFVisibleArea;
                                if ( slotData.reelSlide && slotData.reelSlide.steps ) {
                                    visibleAreaReference = slotData.reelSlide.steps[slotData.reelSlide.steps.length - 1].visArea;
                                } else {
                                    visibleAreaReference = slotData.visArea;
                                }

                                // Calculate the symbol for each position given the column/row.
                                for ( let i = 0; i < reelState.reelStops.length; ++i ) {
                                    for ( let j = 0; j < visibleAreaReference.rowCount; ++j ) {

                                        let pos = reelState.reelStops[i] + j;

                                        // The symbol at that position.
                                        let symbol = reelSet.reels[i].reelStrip[pos];
                                        reelState.symbolList.push( symbol );
                                    }
                                }
                            }
                        } else if ( state === Zen.Slots.GameStates.BASE_GAME ) {
                            if ( slotData.reelSlide && slotData.reelSlide.steps ) {
                                visArea = slotData.reelSlide.steps[slotData.reelSlide.steps.length - 1].visArea;
                            } else {
                                visArea = slotData.visArea;
                            }

                            if ( visArea !== undefined ) {
                                reelState = new ASFReelState( this._config, visArea, slotData );
                            }
                        }
                        break;
                    }

                    case Zen.Slots.GameStates.FREE_SPINS_COMPLETE: {
                        if ( state === Zen.Slots.GameStates.BASE_GAME ) {
                            if ( this._config.defaultState[Zen.Slots.GameStates.BASE_GAME] !== undefined ) {
                                reelState = new ASFReelState( this._config, undefined, slotData );

                                let defaultConfig: ASFDefaultStateConfig = this._config.defaultState[Zen.Slots.GameStates.BASE_GAME];
                                if ( defaultConfig ) {
                                    reelState.reelStops = defaultConfig.reelStops;
                                    reelState.symbolList = defaultConfig.symbolList;
                                    reelState.reelSet = reelState.nextReelSet = defaultConfig.reelSet;
                                }
                            } else if ( slotData.suspendedReelSlide && slotData.suspendedReelSlide.steps ) {
                                if ( packetResponse && packetResponse.isRefreshPacket ) {
                                    visArea = slotData.suspendedReelSlide.steps[slotData.suspendedReelSlide.steps.length - 1].visArea;
                                } else {
                                    visArea = slotData.suspendedReelSlide.steps[0].visArea;
                                }
                            } else if ( slotData.bonusTriggerVisArea ) {
                                visArea = slotData.bonusTriggerVisArea;
                            } else {
                                // TODO: This SHOULD NOT BE HERE... It's actually wrong.
                                // It exists only because of a known ASF issue that will cause this to crash in the special case where 
                                // a bonus game is triggered on the last free spin.
                                //
                                // Once ASF gets its act together, this should be removed with extreme prejudice.
                                if ( slotData.reelSlide && slotData.reelSlide.steps ) {
                                    if ( packetResponse && packetResponse.isRefreshPacket ) {
                                        visArea = slotData.reelSlide.steps[slotData.reelSlide.steps.length - 1].visArea;
                                    } else {
                                        visArea = slotData.reelSlide.steps[0].visArea;
                                    }
                                }
                            }
                        } else if ( slotData.reelSlide && slotData.reelSlide.steps ) {
                            visArea = slotData.reelSlide.steps[slotData.reelSlide.steps.length - 1].visArea;
                        } else {
                            visArea = slotData.visArea;
                        }

                        if ( visArea !== undefined ) {
                            reelState = new ASFReelState( this._config, visArea, slotData );
                        }
                        break;
                    }
                }

                if ( reelState !== undefined ) {
                    reelState.reelSet = String( slotData.reelSet );
                }
            }

            return reelState;
        }

        /**
         * Provides the spin result
         * @param state The game state, as provided in the request.
         */
        protected getSpinResult( state: string ): Zen.Slots.ISpinResult {
            if ( state === undefined ) {
                state = this.getGameState();
            }

            if ( state === Zen.Slots.GameStates.STARTUP ) {
                return undefined;
            }

            state = this.getCascadeGameState( state );

            const slotData = ASFClient.getContainer<ASFSlotResult>( ASFCollection.SLOT_RESULTS );
            const globalState = ASFClient.getContainer<ASFGlobalState>( ASFCollection.GLOBAL );

            if ( slotData !== undefined ) {
                let gameState = this.getCascadeGameState( this.getGameState() );

                if ( gameState !== Zen.Slots.GameStates.STARTUP ) {
                    let result: ASFSpinResult;

                    switch ( gameState ) {
                        case Zen.Slots.GameStates.BASE_GAME:
                        case Zen.Slots.GameStates.FREE_SPINS: {
                            if ( state === gameState ) {
                                result = new ASFSpinResult();

                                // ASF special case where we're coming back from a bonus game and refresh
                                if (
                                    ( globalState.frameworkState === ASFFrameworkState.BONUS_COMPLETE ) &&
                                    slotData.bonusTriggerVisArea
                                ) {
                                    result.reelState = new ASFReelState( this._config, slotData.bonusTriggerVisArea, slotData );
                                } else {
                                    result.reelState = new ASFReelState( this._config, slotData.reelSlide.steps[0].visArea, slotData );
                                    result.cascades = this.generateReelCascades( gameState, slotData, result, slotData.reelSlide );
                                }

                                result.winAmount = slotData.winAmount;
                            } else {
                                return undefined;
                            }
                            break;
                        }
                        case Zen.Slots.GameStates.FREE_SPINS_STARTED: {
                            result = new ASFSpinResult();

                            if ( ( state === Zen.Slots.GameStates.BASE_GAME ) || ( state === Zen.Slots.GameStates.FREE_SPINS_STARTED ) ) {
                                result.reelState = new ASFReelState( this._config, slotData.reelSlide.steps[0].visArea, slotData );
                                result.cascades = this.generateReelCascades( gameState, slotData, result, slotData.reelSlide );
                                result.winAmount = slotData.winAmount;
                            } else if ( state === Zen.Slots.GameStates.FREE_SPINS ) {
                                result.reelState = this.getInitialReelState( gameState );
                            } else {
                                return undefined;
                            }
                            break;
                        }
                        case Zen.Slots.GameStates.FREE_SPINS_COMPLETE: {
                            result = new ASFSpinResult();

                            if ( state === Zen.Slots.GameStates.BASE_GAME ) {
                                if ( slotData.suspendedReelSlide && slotData.suspendedReelSlide.steps ) {
                                    result.reelState = new ASFReelState( this._config, slotData.suspendedReelSlide.steps[0].visArea, slotData );
                                    result.cascades = this.generateReelCascades( gameState, slotData, result, slotData.suspendedReelSlide );

                                    if ( result.cascades && ( result.cascades.length > 0 ) ) {
                                        let asfCascade = ( result.cascades[0] as ASFCascadeResult );

                                        // This is to deal with what is arguably a bug in ASF... The first suspendedReelSlide is
                                        // coming back with win sequences that were already reported when the free spins were
                                        // first triggered. As per Derivco, these should be IGNORED (see ZEUS-1396).
                                        delete asfCascade.sequences[ASFWinSequenceType.STANDARD];
                                        delete asfCascade.sequences[ASFWinSequenceType.FEATURE_TRIGGER];

                                        // When coming back to base game, clear this as the trigger already took place.
                                        if ( asfCascade.isFeatureTrigger ) {
                                            asfCascade.freeSpinsAwarded = undefined;
                                            asfCascade.isFeatureTrigger = false;
                                        }
                                    }
                                } else if ( slotData.bonusTriggerVisArea ) {
                                    result.reelState = new ASFReelState( this._config, slotData.bonusTriggerVisArea, slotData );
                                } else {
                                    // This will likely happen due to the known ASF bug in refresh cases
                                    return undefined;
                                }
                            } else if ( ( state === Zen.Slots.GameStates.FREE_SPINS ) || ( state === Zen.Slots.GameStates.FREE_SPINS_COMPLETE ) ) {
                                result.reelState = new ASFReelState( this._config, slotData.reelSlide.steps[0].visArea, slotData );
                                result.cascades = this.generateReelCascades( gameState, slotData, result, slotData.reelSlide );
                            } else {
                                return undefined;
                            }

                            break;
                        }
                    }

                    if ( result ) {
                        result.totalWinAmount = slotData.totalWinAmount;

                        if ( result.cascades ) {
                            result.winAmount = 0;
                            for ( let cascade of result.cascades ) {
                                if ( cascade.winSequences !== undefined ) {
                                    result.winAmount += cascade.winSequences.winAmount;
                                }

                                if ( cascade.freeSpinsAwarded !== undefined ) {
                                    if ( result.freeSpinsAwarded === undefined ) {
                                        result.freeSpinsAwarded = 0;
                                    }
                                    result.freeSpinsAwarded += cascade.freeSpinsAwarded;
                                }
                            }
                        } else if ( result.winSequences !== undefined ) {
                            result.winAmount = result.winSequences.winAmount;
                        }

                        if ( slotData && slotData.extraWins ) {
                            let extraWinCollection = slotData.extraWins;
                            result.extraWins = extraWinCollection.extraWins.slice();

                            result.winAmount += extraWinCollection.winAmount;
                        }
                    }

                    return result;
                }
            }
            return undefined;
        }

        private generateReelCascades(
            gameState: string,
            slotData: ASFSlotResult,
            result: ASFSpinResult,
            reelSlideCollection: ASFReelSlideCollection
        ): ASFCascadeResult[] {
            if ( !reelSlideCollection || !reelSlideCollection.steps ) {
                return undefined;
            }

            let cascadeList: ASFCascadeResult[] = [];
            let rowCount = slotData.rowCount;
            let columnCount = slotData.columnCount;

            for ( let slideIndex = 0; slideIndex < reelSlideCollection.steps.length; slideIndex++ ) {
                let slide = reelSlideCollection.steps[slideIndex];

                let cascade = new ASFCascadeResult();
                cascade.id = slide.stepId;
                cascade.explodePositions = undefined;
                cascade.cascadePositions = undefined;
                cascade.addedSymbols = undefined;
                cascade.isFeatureTrigger = false;
                cascade.activeMultiplier = slide.multiplier;

                cascade.startState = slide.visArea.symbols;

                if ( ( slide.wins !== undefined ) && ( slide.wins.sequences !== undefined ) ) {
                    for ( let sequence of slide.wins.sequences ) {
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
                                if ( this._config.gameType === ASFGameType.LINES ) {
                                    sequence.sequenceType = ASFWinSequenceType.FEATURE_TRIGGER;
                                } else {
                                    sequence.sequenceType = ASFWinSequenceType.STANDARD;
                                }

                                if ( slotData.slotState === ASFSlotState.STARTING_FREESPIN_MODE ) {
                                    cascade.isFeatureTrigger = true;
                                }
                            } else {
                                sequence.sequenceType = ASFWinSequenceType.STANDARD;
                            }
                        }

                        cascade.addSequence( sequence );
                    }
                }

                if ( slideIndex < reelSlideCollection.steps.length - 1 ) {
                    cascade.explodePositions = reelSlideCollection.steps[slideIndex + 1].dissolvedPositions;
                    cascade.endState = reelSlideCollection.steps[slideIndex + 1].visArea.symbols;
                }

                let columnData: NumericDictionary<number[]> = {};
                for ( let i = 0; i < columnCount; i++ ) {
                    columnData[i] = [];
                }
                if ( cascade.explodePositions ) {
                    cascade.addedSymbols = {};
                    cascade.cascadePositions = {};

                    for ( let column = 0; column < columnCount; column++ ) {
                        for ( let row = 0; row < rowCount; row++ ) {
                            let position = this._config.mapTopLeftPosition( ( row * columnCount ) + column );
                            if ( cascade.explodePositions.indexOf( position ) >= 0 ) {
                                columnData[column].push( row );
                            }
                        }
                    }
                }
                for ( let i = 0; i < columnCount; i++ ) {
                    let data = columnData[i];
                    data.sort( ( a, b ) => a - b );

                    for ( let j = 0; j < data.length; j++ ) {
                        let position = this._config.mapTopLeftPosition( ( j * columnCount ) + i );
                        cascade.addedSymbols[position] = cascade.endState[position];
                    }
                    if ( ( data.length > 0 ) && ( data.length < rowCount ) ) {
                        let reverseList: number[] = [];
                        for ( let j = rowCount - 1; j >= 0; j-- ) {
                            if ( data.indexOf( j ) < 0 ) {
                                reverseList.push( j );
                            }
                        }

                        let toPosition: number = rowCount - 1;
                        while ( reverseList.length > 0 ) {
                            let fromPosition = reverseList.shift();

                            if ( fromPosition !== toPosition ) {
                                cascade.cascadePositions[this._config.mapTopLeftPosition( ( fromPosition * columnCount ) + i )] =
                                    this._config.mapTopLeftPosition( ( toPosition * columnCount ) + i );
                            }
                            toPosition--;
                        }
                    }
                }

                cascadeList.push( cascade );
            }

            if ( cascadeList.length > 0 ) {
                let lastCascade = cascadeList[cascadeList.length - 1];
                if (
                    ( lastCascade.id !== "Initial" ) &&
                    ( lastCascade.explodePositions === undefined ) &&
                    ( lastCascade.winSequences === undefined ) &&
                    ( lastCascade.triggerSequences === undefined )
                ) {
                    cascadeList.pop();
                } else if ( ( cascadeList.length === 1 ) && !cascadeList[0].isFeatureTrigger ) {
                    cascadeList = undefined;
                }
            }

            if ( ( cascadeList !== undefined ) && ( cascadeList.length === 0 ) ) {
                cascadeList = undefined;
            }

            return cascadeList;
        }

        /**
         * Maps the game state passed in to one the cascade provider understands.
         * If it is a game state it is unaware of, it will use the framework/slot state to take an
         * educated guess
         */
        private getCascadeGameState( gameState: string ): string {

            switch ( gameState ) {
                case Zen.Slots.GameStates.STARTUP:
                case Zen.Slots.GameStates.BASE_GAME:
                case Zen.Slots.GameStates.FREE_SPINS_STARTED:
                case Zen.Slots.GameStates.FREE_SPINS:
                case Zen.Slots.GameStates.FREE_SPINS_COMPLETE:
                case Zen.Slots.GameStates.SUPER_FREE_SPINS_STARTED:
                case Zen.Slots.GameStates.SUPER_FREE_SPINS:
                case Zen.Slots.GameStates.SUPER_FREE_SPINS_COMPLETE:
                case Zen.Slots.GameStates.MAX_FREE_SPINS_STARTED:
                case Zen.Slots.GameStates.MAX_FREE_SPINS:
                case Zen.Slots.GameStates.MAX_FREE_SPINS_COMPLETE:
                    return gameState;
            }

            const globalState = ASFClient.getContainer<ASFGlobalState>( ASFCollection.GLOBAL );
            const slotData = ASFClient.getContainer<ASFSlotResult>( ASFCollection.SLOT_RESULTS );
            if ( globalState && slotData ) {
                // Check if we're in SuperFreeSpins or MaxFreeSpins stage (currentStage exists on AnvilSlotResult)
                const currentStage = (slotData as any).currentStage;
                if ( currentStage === "SuperFreeSpins" ) {
                    switch ( slotData.slotState ) {
                        case ASFSlotState.STARTING_FREESPIN_MODE:
                            return Zen.Slots.GameStates.SUPER_FREE_SPINS_STARTED;
                        case ASFSlotState.FREESPIN_MODE:
                            return Zen.Slots.GameStates.SUPER_FREE_SPINS;
                        case ASFSlotState.FREESPIN_MODE_COMPLETE:
                            return Zen.Slots.GameStates.SUPER_FREE_SPINS_COMPLETE;
                    }
                } else if ( currentStage === "MaxFreeSpins" ) {
                    switch ( slotData.slotState ) {
                        case ASFSlotState.STARTING_FREESPIN_MODE:
                            return Zen.Slots.GameStates.MAX_FREE_SPINS_STARTED;
                        case ASFSlotState.FREESPIN_MODE:
                            return Zen.Slots.GameStates.MAX_FREE_SPINS;
                        case ASFSlotState.FREESPIN_MODE_COMPLETE:
                            return Zen.Slots.GameStates.MAX_FREE_SPINS_COMPLETE;
                    }
                }
                
                switch ( slotData.slotState ) {
                    case ASFSlotState.STARTING_FREESPIN_MODE:
                    case ASFSlotState.FREESPIN_MODE:
                        return Zen.Slots.GameStates.FREE_SPINS;
                    case ASFSlotState.FREESPIN_MODE_COMPLETE:
                        return Zen.Slots.GameStates.FREE_SPINS_COMPLETE;
                    case ASFSlotState.NORMAL_SPINMODE:
                        return Zen.Slots.GameStates.BASE_GAME;
                }
            }

            return Zen.Slots.GameStates.STARTUP;
        }
    }
}