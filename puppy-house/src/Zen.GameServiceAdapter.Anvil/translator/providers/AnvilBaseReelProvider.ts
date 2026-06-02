module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for spinning reels in Anvil
     */
    export abstract class AnvilBaseReelProvider extends ASFSpinningReelProvider {

        /**
         * The Anvil configuration.
         */
        protected _config: AnvilConfiguration;

        /**
         * The name of the data provider
         */
        public abstract readonly name: string;

        /**
         * Get the reel state for a specific reel set
         * @param reelSet the reel set ID
         */
        protected getReelSetState( reelSet: string ): Zen.Slots.IReelState {
            const spinResult = this.getSpinResult( undefined );
            if ( spinResult !== undefined ) {
                return spinResult.reelState;
            }

            const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );

            if ( slotData !== undefined ) {
                const visArea = slotData.stages[slotData.currentStage]?.visArea;
                if ( visArea !== undefined ) {
                    let reelState = new ASFReelState( this._config, visArea, slotData );
                    reelState.reelSet = reelSet;
                    reelState.nextReelSet = undefined;
                    return reelState;
                }
            }

            return undefined;
        }

        /**
         * Provides the initial reel state
         * @param state The game state
         */
        protected getInitialReelState( state: string ): Zen.Slots.IReelState {
            const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );
            let reelState: ASFReelState;

            if ( slotData !== undefined ) {
                const resultSourceFeature = ( this._config.reelResultOverrides.getValue( slotData.currentStage ) ?? slotData.currentStage );

                if ( slotData.visArea !== undefined ) {
                    reelState = new ASFReelState( this._config, slotData.visArea, slotData );
                } else if ( slotData.stages[resultSourceFeature]?.visArea !== undefined ) {
                    reelState = new ASFReelState( this._config, slotData.stages[resultSourceFeature].visArea, slotData );
                } else if ( slotData.stages[slotData.currentStage]?.visArea !== undefined ) {
                    reelState = new ASFReelState( this._config, slotData.stages[slotData.currentStage].visArea, slotData );
                } else if ( slotData.stages[slotData.nextStage]?.visArea !== undefined ) {
                    reelState = new ASFReelState( this._config, slotData.stages[slotData.nextStage].visArea, slotData );
                }
            }

            this.validateReelState( reelState );
            return reelState;
        }

        /**
         * Provides the symbol state
         * @param state The game state
         */
        protected getSpinResult( state: string ): Zen.Slots.ISpinResult {
            let spinResult = ( super.getSpinResult( state ) as ASFSpinResult );
            if ( spinResult !== undefined ) {
                this.validateReelState( spinResult.reelState );
            }
            return spinResult;
        }

        /**
         * If a "reel set" isn't really an actual reel set (such as the "Second CHance" in Book of Oz 2),
         * make the "reelSet" and "nextReelSet" values equal. This makes sense in that the "next" reel set
         * would be more accurate, but that doesn't mean the the next spin actually requires those reels;
         * that should be managed by the game state at the game level.
         * @param reelState The reel state to inspect
         */
        protected validateReelState( reelState: ASFReelState ): void {
            if ( reelState !== undefined ) {
                const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );
                let previousVis = slotData.stages[reelState.reelSet]?.visArea;
                let nextVis = slotData.stages[reelState.nextReelSet]?.visArea;

                if ( ( previousVis !== undefined ) && ( nextVis !== undefined ) ) {
                    if ( ( previousVis.symbols === undefined ) || ( previousVis.symbols.length === 0 ) ) {
                        reelState.reelSet = reelState.nextReelSet;
                    } else if ( ( nextVis.symbols === undefined ) || ( nextVis.symbols.length === 0 ) ) {
                        reelState.nextReelSet = reelState.reelSet;
                    }
                }
            }
        }
    }
}