/// <reference path="AnvilBaseReelProvider.ts" />

module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for spinning reels in Anvil.
     * Handles traditional spinning reel mechanics without cascading effects.
     */
    export class AnvilSpinningReelProvider extends AnvilBaseReelProvider {

        /**
         * The name of the data provider
         */
        public readonly name: string = "AnvilSpinningReelProvider";

        /**
         * Provides the initial reel state for spinning reels.
         * @param state The game state to retrieve the initial reel state for.
         * @returns The initial reel state with symbol positions.
         */
        protected getInitialReelState( state: string ): Zen.Slots.IReelState {
            const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );
            const stageName = this.getStageName( state, slotData );
            const stage: AnvilSlotStage = slotData.stages[stageName];

            if ( this.hasValidReelResults( stage ) ) {
                return this.createReelStateFromStage( stage, slotData );
            }

            return super.getInitialReelState( state );
        }

        /**
         * Provides the spin result for spinning reels.
         * @param state The game state, as provided in the request.
         * @returns The complete spin result including reel states and win information.
         */
        protected getSpinResult( state: string ): Zen.Slots.ISpinResult {
            const result = super.getSpinResult( state ) as ASFSpinResult;
            this.addAdditionalReelStates( result, state );
            return result;
        }

        /**
         * Determines the appropriate stage name based on the current state and configuration.
         * @param state The requested game state.
         * @param slotData The current slot data.
         * @returns The resolved stage name to use.
         */
        private getStageName( state: string, slotData: AnvilSlotResult ): string {
            let stageName = Zen.Utilities.exists( state ) && state in slotData.stages ? state : slotData.currentStage;
            return this._config.reelResultOverrides.getValue( stageName ) ?? stageName;
        }

        /**
         * Checks if the stage has valid reel results for processing.
         * @param stage The stage to check for valid reel results.
         * @returns True if the stage has valid reel results, false otherwise.
         */
        private hasValidReelResults( stage: AnvilSlotStage ): boolean {
            const resultCount = stage?.visArea?.reelVisResults?.length;
            return resultCount > 0;
        }

        /**
         * Creates a reel state from the provided stage data.
         * @param stage The stage containing the reel data.
         * @param slotData The slot data for context.
         * @returns A new ASFReelState instance.
         */
        private createReelStateFromStage( stage: AnvilSlotStage, slotData: AnvilSlotResult ): ASFReelState {
            const resultCount = stage.visArea.reelVisResults.length;
            const reelState = new ASFReelState( this._config, stage.visArea.reelVisResults[resultCount - 1], slotData );
            this.validateReelState( reelState );
            return reelState;
        }

        /**
         * Adds additional reel states to the spin result if multiple reel results exist.
         * @param result The spin result to add additional reel states to.
         * @param state The current game state.
         */
        private addAdditionalReelStates( result: ASFSpinResult, state: string ): void {
            const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );
            const stageName = this.getStageName( state, slotData );
            const stage: AnvilSlotStage = slotData.stages[stageName];

            if ( this.hasMultipleReelResults( stage ) ) {
                result.additionalReelStates = this.createAdditionalReelStates( stage, slotData );
            }
        }

        /**
         * Checks if the stage has multiple reel results that need to be processed.
         * @param stage The stage to check for multiple reel results.
         * @returns True if multiple reel results exist, false otherwise.
         */
        private hasMultipleReelResults( stage: AnvilSlotStage ): boolean {
            return stage?.visArea?.reelVisResults?.length > 1;
        }

        /**
         * Creates additional reel states from the stage's reel results.
         * @param stage The stage containing the reel results.
         * @param slotData The slot data for context.
         * @returns An array of additional ASFReelState instances.
         */
        private createAdditionalReelStates( stage: AnvilSlotStage, slotData: AnvilSlotResult ): ASFReelState[] {
            const additionalReelStates: ASFReelState[] = [];

            // Starting from index 1. Reel state at index 0 is already stored in result.reelStates
            for ( let i = 1; i < stage.visArea.reelVisResults.length; i++ ) {
                const visArea = stage.visArea.reelVisResults[i];
                additionalReelStates.push( new ASFReelState( this._config, visArea, slotData ) );
            }

            return additionalReelStates;
        }
    }
}