module Game {

    /**
     *  Configuration for TriggerFeatureBuyBehavior.
     */
    export class TriggerFeatureBuyBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * The purchase index to activate when triggered.
         */
        public purchaseIndex: number;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            this.retrieveRequiredField( jsonConfiguration, "purchaseIndex" );
            super.populateFromJson( jsonConfiguration );
        }
    }

    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( TriggerFeatureBuyBehaviorConfig, TriggerFeatureBuyBehavior, "triggerFeatureBuy" ) );
}