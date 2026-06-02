module Game {

    /**
     * Represents the configuration for an instance of the MoveSymbolsToWinPresentation class.
     */
    export class MoveSymbolsToWinPresentationBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * Name of symbol matrix
         */
        public symbolMatrixName: string;

        /**
         * Messages that can interrupt win cycle
         */
        public interruptMessages: string[] = [];

        /**
         * The name of the object containing the paylines. Required.
         */
        public paylineContainerName: string;

        /**
         * The name of the object containing the payline text. Required.
         */
        public paylineTextContainerName: string;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.symbolMatrixName ) ) {
                this.symbolMatrixName = jsonConfiguration.symbolMatrixName;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.interruptMessages ) ) {
                this.interruptMessages = jsonConfiguration.interruptMessages;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.paylineContainerName ) ) {
                this.paylineContainerName = jsonConfiguration.paylineContainerName;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.paylineTextContainerName ) ) {
                this.paylineTextContainerName = jsonConfiguration.paylineTextContainerName;
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        MoveSymbolsToWinPresentationBehaviorConfig, MoveSymbolsToWinPresentationBehavior, "moveSymbolsToWinPresentation" ) );
}