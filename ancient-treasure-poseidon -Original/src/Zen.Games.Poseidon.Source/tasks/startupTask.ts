module Game {

    /**
     * The StartupTask is the first task that gets executed in the game. It is responsible for initial loading,
     * determining if an intro screen should be displayed, and other initialization actions.
     */
    export class StartupTask extends Zen.Slots.BaseStartupTask {

        /**
         * Creates a new startup task.
         * @param config The configuration to use for this task.
         */
        public constructor( config: Zen.Slots.BaseStartupTaskConfig ) {
            super( config );

            // Initialize dependencies
            this.add( new Zen.Slots.InitializeDynamicSymbolMatrixDependenciesActionBuilder() );

            this._config.postStartupActions = [
                new InitializeConsoleAction(),
                new StoreInitialFreeGamesOfferAction(),
                new Zen.Slots.ProgressiveInitializeAction()
            ];
        }
    }

    // Register a factory for this type.
    Zen.TaskManager.registerFactory( new Zen.TaskFactory( Zen.Slots.BaseStartupTaskConfig, StartupTask, "startupTask" ) );
}