module Zen {

    /**
     * Represents the configuration for a time delay trigger behavior.
     * The time delay should be passed in the userData parameter of trigger().
     */
    export class TimeDelayTriggerBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * The names of the behaviors to be triggered.
         */
        public triggeredBehaviors: string[] = [];

        /**
         * A hardcoded delay to be used. Overrides userData passed in trigger if defined.
         */
        public delay: number;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.triggeredBehaviors !== undefined ) {
                this.triggeredBehaviors = jsonConfiguration.triggeredBehaviors as string[];
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( TimeDelayTriggerBehaviorConfig, TimeDelayTriggerBehavior, "timeDelayTrigger" ) );
}