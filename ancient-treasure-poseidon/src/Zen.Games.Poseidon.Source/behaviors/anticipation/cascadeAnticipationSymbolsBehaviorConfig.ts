module Game {

    /**
     * Represents the configuration for an instance of the CascadeAnticipationSymbolsBehavior class.
     */
    export class CascadeAnticipationSymbolsBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Incoming messages which signify the cascading anticipation has started.
         */
        public anticipationStartedMessages: string[];

        /**
         * Incoming messages which signify the cascading anticipation has completed.
         */
        public anticipationCompletedMessages: string[];

        /**
         * The animation state to apply to symbols that are currently anticipating.
         * Defaults to Zen.Slots.SymbolAnimationStates.ANTICIPATE if not provided.
         */
        public anticipatedState: string = Zen.Slots.SymbolAnimationStates.ANTICIPATE;

        /**
         * The animation state to apply to symbols which aren't currently anticipating.
         */
        public nonAnticipatedState: string;

        /**
         * The animation state to apply when anticipation ends for a symbol.
         */
        public outroState: string;

        /**
         * Asset sets required to be loaded for anticipation to be available.
         */
        public assetDependencies: string[];

        /**
         * The name of the symbol matrix to use. Defaults to the GameDataContainer matrix name.
         */
        public symbolMatrix: string = GameDataContainer.SYMBOL_MATRIX_NAME;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, ["anticipationStartedMessages", "anticipationCompletedMessages", "assetDependencies"] );
            this.retrieveOptionalFields( jsonConfiguration, ["nonAnticipatedState", "outroState", "symbolMatrix", "anticipatedState"] );
        }
    }

    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( CascadeAnticipationSymbolsBehaviorConfig, CascadeAnticipationSymbolsBehavior, "cascadeAnticipationSymbols" ) );
}