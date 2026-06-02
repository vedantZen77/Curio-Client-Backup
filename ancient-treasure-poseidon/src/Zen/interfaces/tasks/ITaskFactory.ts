module Zen {

    /**
     * Represents a task factory which is used to create tasks from configuration.
     */
    export interface ITaskFactory {

        /**
         * Gets the configuration type name
         */
        readonly configurationTypeName: string;

        /**
         * Gets a task configuration from the
         * provided configuration.
         * @param configuration The configuration to load from.
         */
        getConfig( configuration: any ): BaseTaskConfig;

        /**
         * Creates a new task instance from the provided configuration.
         * @param parsedConfig The task configuration.
         */
        createTaskInstance( parsedConfig: BaseTaskConfig ): BaseTask;
    }
}