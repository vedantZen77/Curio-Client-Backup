module Zen.Slots {

    /**
     * The configuration for a process refresh task.
     */
    export class BaseProcessRefreshTaskConfig extends Zen.BaseTaskConfig {

        /**
         * Populates this configuration's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }
    }

    // Register a factory for this type.
    Zen.TaskManager.registerFactory( new Zen.TaskFactory( BaseProcessRefreshTaskConfig, BaseProcessRefreshTask, "baseProcessRefresh" ) );
}