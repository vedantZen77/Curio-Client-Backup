module Zen {

    /**
     * Manages tasks throughout the system.
     */
    export class TaskManager {

        private static _factories: Dictionary<ITaskFactory> = {};
        private static _initialTaskName: string;
        private static _tasks: Dictionary<BaseTask> = {};
        private static _triggers: Dictionary<TaskTriggerConfig> = {};
        private static _loaded: boolean = false;

        /**
         * Performs initialization routines on this manager.
         */
        public static initialize(): void {
            TaskManager.load();
        }

        /**
         * Starts the task manager, executing the initial configured task.
         */
        public static start(): void {

            // Only actually start if config has been loaded. This is to maintain backward compatibility with games
            // which do not use the task manager.
            if ( TaskManager._loaded ) {
                TaskManager.startTask( TaskManager._tasks[TaskManager._initialTaskName] );
            }
        }

        /**
         * Registers a new factory with this manager.
         * @param factory The factory to be registered.
         */
        public static registerFactory( factory: ITaskFactory ): void {
            if ( !Utilities.exists( TaskManager._factories[factory.configurationTypeName] ) ) {
                TaskManager._factories[factory.configurationTypeName] = factory;
            } else {
                throw new Error( `TaskManager::registerFactory - duplicate registration for type ${factory.configurationTypeName}.` );
            }
        }

        /**
         * Called when the task manager config is loaded.
         * @param msg The message to be handled.
         */
        private static load(): void {

            let json: any = Zen.AssetManager.getAssetData( "taskConfig.json" );
            if ( Utilities.exists( json ) ) {

                // The name of the initial task.
                if ( Utilities.exists( json.initialTask ) ) {
                    TaskManager._initialTaskName = String( json.initialTask );
                } else {
                    throw new Error( "TaskManager:initialTask must be defined." );
                }

                // Task definitions first.
                if ( Utilities.exists( json.tasks ) ) {
                    TaskManager.extractTasksFromConfiguration( json.tasks );
                } else {
                    throw new Error( "TaskManager:tasks must be defined." );
                }

                // Message triggers. This also verifies that the task is valid.
                if ( Utilities.exists( json.taskMessageTriggers ) ) {
                    TaskManager.extractMessageTriggersFromConfiguration( json.taskMessageTriggers );
                } else {
                    throw new Error( "TaskManager:taskMessageTriggers must be defined." );
                }

                TaskManager._loaded = true;
            }
        }

        /**
         * Extracts tasks from the provided configuration.
         * @param jsonConfiguration The configuration to parse and extract tasks from. Should be an array of objects.
         */
        private static extractTasksFromConfiguration( jsonConfiguration: any ): void {
            TaskManager._tasks = {};

            // Each task object.
            for ( let rawConfig of jsonConfiguration ) {

                if ( !Utilities.exists( rawConfig.type ) ) {
                    throw new Error( `TaskManager::extractTasksFromConfiguration - Format error (missing type) - ${JSON.stringify( rawConfig )}.` );
                }

                let factory = TaskManager._factories[rawConfig.type];
                if ( !Utilities.exists( factory ) ) {
                    throw new Error( `TaskManager::extractTasksFromConfiguration - No factory exists for type ${rawConfig.type}.` );
                }

                // Create the config and task, then append it to the dictionary.
                let config = factory.getConfig( rawConfig );
                let task = factory.createTaskInstance( config );
                TaskManager._tasks[config.name] = task;
            }
        }

        /**
         * Extracts message triggers from configuration.
         * @param jsonConfiguration The json to extract from. Should be an array of objects
         */
        private static extractMessageTriggersFromConfiguration( jsonConfiguration: any ): void {

            // Extract configuration first.
            for ( let rawTriggerConfig of jsonConfiguration ) {
                let triggerConfig = new TaskTriggerConfig();
                triggerConfig.populateFromJson( rawTriggerConfig );

                // Verify that a task exists for any clear/startTask entry.
                for ( let taskName of triggerConfig.clearTaskNames ) {
                    if ( !Utilities.exists( TaskManager._tasks[taskName] ) ) {
                        throw new Error( "TaskManager::extractTasksFromConfiguration - invalid clear task name on trigger: " + taskName );
                    }
                }

                if ( !Utilities.exists( TaskManager._tasks[triggerConfig.startTaskName] ) ) {
                    throw new Error( "TaskManager::extractTasksFromConfiguration - invalid start task name on trigger: " + triggerConfig.startTaskName );
                }

                // For each message code, create a dictionary entry with the task configuration
                // as well as a message subscription for it. This way, a quick lookup can be done
                // when the message code is recieved and the appropriate task can be run.
                for ( let code of triggerConfig.messageCodes ) {
                    Zen.MessagePublisher.subscribe( code, TaskManager.onTriggerMessage );
                    TaskManager._triggers[code] = triggerConfig;
                }
            }
        }

        /**
         * Called when a subscribed trigger message is recieved.
         * @param message The message to be handled.
         */
        private static onTriggerMessage( message: IMessage ): boolean {

            // Retrieve the appropriate trigger.
            let trigger = TaskManager._triggers[message.code];

            // Send any messages first.
            for ( let code of trigger.outMessageCodes ) {
                Zen.Message.postPriority( code );
            }

            // Clear appropriate tasks first.
            for ( let taskName of trigger.clearTaskNames ) {
                TaskManager._tasks[taskName].clear();
            }

            // Execute the start task.
            TaskManager.startTask( TaskManager._tasks[trigger.startTaskName] );

            return true;
        }

        private static startTask( task: BaseTask ): void {
            zenDiagnostics.debug( "TaskManager::starting task: " + task.name );
            task.start( TaskManager.onTaskComplete );
        }

        private static onTaskComplete( task: BaseTask ): void {
            zenDiagnostics.debug( "TaskManager::task complete: " + task.name );

            // Get the name of the next task, if one is configured.
            let nextTaskName = task.onCompleteTaskName;

            // If there is a configured "next task", start it.
            if ( Utilities.exists( nextTaskName ) ) {
                TaskManager.startTask( TaskManager._tasks[nextTaskName] );
            }
        }
    }
}