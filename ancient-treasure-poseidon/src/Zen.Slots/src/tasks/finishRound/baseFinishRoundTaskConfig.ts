module Zen.Slots {

    /**
     * The configuration for a round finish task.
     */
    export class BaseFinishRoundTaskConfig extends BaseTaskConfig {

        /**
         * Populates this configuration's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }
    }
}