module Game {

    /**
     * Configuration class for the payout display behavior.
     * The behavior is created directly via type reference, so this class primarily
     * exists to document the expected configuration surface and to provide
     * consistent parsing utilities if needed in the future.
     */
    export class PayoutDisplayBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * Name of the symbol count text component.
         */
        public symbolCountComponentName: string;

        /**
         * Name of the symbol icon sprite component.
         */
        public symbolIconComponentName: string;

        /**
         * Name of the win amount text component.
         */
        public winAmountComponentName: string;

        /**
         * Name of the ways count text component.
         */
        public waysCountComponentName: string;

        /**
         * Name of the matrix to get symbol information from.
         */
        public matrixName: string = "symbolMatrix";

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, [
                "symbolCountComponentName",
                "symbolIconComponentName",
                "winAmountComponentName",
                "waysCountComponentName"
            ] );

            if ( Zen.Utilities.exists( jsonConfiguration.matrixName ) ) {
                this.matrixName = jsonConfiguration.matrixName;
            }
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( PayoutDisplayBehaviorConfig, PayoutDisplayBehavior, "Game.PayoutDisplayBehavior" )
    );
}

