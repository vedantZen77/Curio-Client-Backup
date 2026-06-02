module Zen.Slots {

    /**
     * The configuration for a round finish task.
     */
    export abstract class BaseStartRoundTaskConfig extends BaseTaskConfig {

        /**
         * Populates this configuration's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }
    }
}