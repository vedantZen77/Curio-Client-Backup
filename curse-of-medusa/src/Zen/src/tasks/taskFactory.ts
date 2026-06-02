module Zen {

    /**
     * Represents a base task factory which is used to create tasks from configuration.
     */
    export class TaskFactory<T extends BaseTaskConfig, U extends BaseTask> implements ITaskFactory {

        /**
         * Represents a reference to a task config class constructor via a function definition of the same data shape/signature
         */
        protected _configClass: new ( rawConfig?: any ) => T;

        /**
         * Represents a reference to a task class constructor via a function definition of the same data shape/signature
         */
        protected _taskClass: new ( parsedConfig: T ) => U;

        /**
         * The string to use in configuration to denote that this factory should be used for creating the configured task(s).
         */
        protected _configurationTypeName: string;

        /**
         * 
         * @param configClass A reference to a config class which will be dynamically instantiated by this factory to create task definitions.
         * @param taskClass A reference to a task class which will be dynamically instantiated by this factory when creating task instances.
         * @param configurationTypeName The string which should be used in configuration to denote that this factory instance should be used.
         */
        public constructor( configClass: new ( rawConfig?: any ) => T, taskClass: new ( parsedConfig: T ) => U, configurationTypeName: string ) {
            this._configurationTypeName = configurationTypeName;
            this._configClass = configClass;
            this._taskClass = taskClass;
        }

        /**
         * Gets the configuration type name
         */
        public get configurationTypeName(): string {
            return this._configurationTypeName;
        }

        /**
         * Gets a task configuration from the
         * provided configuration.
         * @param configuration The configuration to load from.
         */
        public getConfig( configuration: any ): BaseTaskConfig {
            if ( Utilities.exists( configuration.type ) ) {
                if ( configuration.type !== this._configurationTypeName ) {
                    return undefined;
                } else {
                    let parsedConfig = new this._configClass();
                    parsedConfig.populateFromJson( configuration );
                    return parsedConfig;
                }
            } else {
                throw new Error( "TaskFactory: type name must be defined. Config: " + JSON.stringify( configuration ) );
            }
        }

        /**
         * Creates a new task instance from the provided configuration.
         * @param parsedConfig The task configuration.
         * @returns A task instance configured based on the provided JSON object.
         */
        public createTaskInstance( parsedConfig: T ): U {
            return new this._taskClass( parsedConfig ) as U;
        }
    }
}