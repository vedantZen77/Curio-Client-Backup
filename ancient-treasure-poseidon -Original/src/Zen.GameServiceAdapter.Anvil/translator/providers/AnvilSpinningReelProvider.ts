/// <reference path="AnvilBaseReelProvider.ts" />

module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for spinning reels in Anvil
     */
    export class AnvilSpinningReelProvider extends AnvilBaseReelProvider {

        /**
         * The name of the data provider
         */
        public readonly name: string = "AnvilSpinningReelProvider";

        /**
         * Provides the initial reel state
         * @param state The game state
         */
        protected getInitialReelState( state: string ): Zen.Slots.IReelState {

            const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );
            let stageName = Zen.Utilities.exists( state ) && state in slotData.stages ? state : slotData.currentStage;

            stageName = ( this._config.reelResultOverrides.getValue( stageName ) ?? stageName );

            const stage: AnvilSlotStage = slotData.stages[stageName];
            let reelState: ASFReelState;

            const resultCount = stage?.visArea?.reelVisResults?.length;

            if ( resultCount > 0 ) {
                reelState = new ASFReelState( this._config, stage.visArea.reelVisResults[resultCount - 1], slotData );
                this.validateReelState( reelState );
            } else {
                reelState = super.getInitialReelState( state );
            }

            return reelState;
        }

        /**
         * Provides the spin result
         * @param state The game state, as provided in the request.
         */
        protected getSpinResult( state: string ): Zen.Slots.ISpinResult {
            const result = super.getSpinResult( state ) as ASFSpinResult;

            const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );
            const stageName = Zen.Utilities.exists( state ) && state in slotData.stages ? state : slotData.currentStage;
            const stage: AnvilSlotStage = slotData.stages[stageName];

            if ( stage?.visArea?.reelVisResults?.length > 1 ) {
                result.additionalReelStates = [];

                // Starting from index 1. Reel state at index 0 is already stored in result.reelStates
                for ( let i = 1; i < stage.visArea.reelVisResults.length; i++ ) {
                    const visArea = stage.visArea.reelVisResults[i];
                    result.additionalReelStates.push( new ASFReelState( this._config, visArea, slotData ) );
                }
            }

            return result;
        }
    }
}