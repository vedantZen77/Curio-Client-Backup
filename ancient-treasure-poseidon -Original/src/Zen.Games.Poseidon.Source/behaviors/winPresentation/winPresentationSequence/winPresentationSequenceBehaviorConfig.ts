module Game {

    /**
     * Represents the configuration for an instance of the WinPresentationSummaryBehavior class.
     */
    export class WinPresentationSequenceBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Name of the symbol matrix that contain the symbols
         */
        public symbolMatrixName: string;

        /**
         * (Optional) Name of the container for the symbol win cycle, where the winning symbols exist during win presentation.
         * Leave undefined if the symbols are not moved from the symbol matrix.
         */
        public winCycleContainerName: string;

        /**
         * (Optional) The symbol container winning symbols should be moved into while playing their win animation.
         * This symbol container must also be configured on the specified symbol matrix's symbolContainers list.
         */
        public winningSymbolsContainer: string;

        /**
         * TRUE if symbols ar to be sorted
         */
        public sortSymbols: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, ["symbolMatrixName"] );
            this.retrieveOptionalFields( jsonConfiguration, ["winCycleContainerName", "winningSymbolsContainer", "sortSymbols"] );
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        WinPresentationSequenceBehaviorConfig, WinPresentationSequenceBehavior, "winPresentationSequencer" ) );
}