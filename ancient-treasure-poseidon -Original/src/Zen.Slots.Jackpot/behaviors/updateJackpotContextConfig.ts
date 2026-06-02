module Zen.Slots.Jackpot {

    /**
     * Config class for the UpdateJackpotContextBehavior.
     */
    export class UpdateJackpotContextConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /** The config fields required by this behavior. */
        private readonly _requiredFields: string[] = ["contextName"];

        private readonly _optionalFields: string[] = ["tokensToGrowPot", "tokensToGrowOverrides", "potGrowthTiers", "clearIfUndefined"];

        /** The name of the context stored in the data manager. */
        public contextName: string;

        /** 
         * The number of tokens needed to cause the pot to grow to the next fill level. 
         * If this is not set, a growth tier will not be sent.
         */
        public tokensToGrowPot: number;

        /**
         * [Optional] Overrides to the normal number of tokens to cause the pot to grow to the next fill level.
         * The key is the current tier to grow from, and the value is the number of tokens required to grow to the next.
         * If this isn't set, it is assumed the jackpot is static and does not fill up with coins.
         */
        public tokensToGrowOverrides: NumericDictionary<number>;

        /** 
         * The number of tiers the jackpot coin fill has. 
         * The growth level will be capped to this.
         */
        public potGrowthTiers: number;

        /**
         * If TRUE, this will set the pot size to zero if the token query comes back with no value
         */
        public clearIfUndefined: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( UpdateJackpotContextConfig, UpdateJackpotContextBehavior, "updateJackpotContext" ) );
}