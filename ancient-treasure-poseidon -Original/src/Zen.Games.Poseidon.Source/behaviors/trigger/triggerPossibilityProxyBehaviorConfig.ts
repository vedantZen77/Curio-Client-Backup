module Game {

    /**
     *  Configuration for TriggerPossibilityProxyBehavior
     */
    export class TriggerPossibilityProxyBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {
        private static readonly REQUIRED_FIELDS: string[] = ["onSuccessMessages", "onFailMessages", "resetMessages", "onSymbolCounterBehaviorMessages", "minMatchCount", "reelLandMessage", "defaultMatchesPossibleOnEachReel"];
        private static readonly OPTIONAL_FIELDS: string[] = ["reelSetMatchesPossibleOnEachReel", "symbolMatrixName", "gameStates"];

        /**
         * The name of the symbol matrix which should be referenced.
         */
        public symbolMatrixName: string = "symbolMatrix";

        /**
         * The message(s) from a "SymbolCounterBehavior" to listen to for symbol count increases
         */
        public onSymbolCounterBehaviorMessages: string[];

        /**
         * Messages that will reset the internal conditions of this behavior
         */
        public resetMessages: string[];

        /**
         * Message(s) to send when triggered and the given anticipation IS still possible
         */
        public onSuccessMessages: string[];

        /**
         * Message(s) to send when triggered and the given anticipation IS NOT still possible
         */
        public onFailMessages: string[];

        /**
         * The min number of matching symbols to count as a trigger
         */
        public minMatchCount: number;

        /**
         * The reel landing message to listen to
         */
        public reelLandMessage: string;

        /**
         * The default max possible scatters, per reel index, that can appear
         * NOTE: Reelsets with 0 scatters shouldn't trigger this behavior and do not need configured
         */
        public defaultMatchesPossibleOnEachReel: number[];

        /**
         * Reelset specific over rides for max scatter counts, per reel index, that can appear
         * NOTE: Reelsets with 0 scatters shouldn't trigger this behavior and do not need configured
         */
        public reelSetMatchesPossibleOnEachReel?: Zen.Dictionary<number[]>;

        /**
         * Optional game state filter. If present will only execute in listed states. If not state, will always execute
         */
        public gameStates?: string[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ) {
            super.populateFromJson( jsonConfiguration );
            this.retrieveRequiredFields( jsonConfiguration, TriggerPossibilityProxyBehaviorConfig.REQUIRED_FIELDS );
            this.retrieveOptionalFields( jsonConfiguration, TriggerPossibilityProxyBehaviorConfig.OPTIONAL_FIELDS );
        }
    }

    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( TriggerPossibilityProxyBehaviorConfig, TriggerPossibilityProxyBehavior, "anticipationPossibilityProxy" ) );
}