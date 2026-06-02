module Zen.Slots {

    /**
     * The Startup Task is the first task that gets executed in the game. It is responsible for initial loading,
     * determining if an intro screen should be displayed, and other initialization actions.
     */
    export class BaseStartupTask extends Zen.BaseTask<BaseStartupTaskConfig> {

        /**
         * Constructs a new instance of this task.
         * @param config The configuration to use for this task.
         */
        public constructor( config: BaseStartupTaskConfig ) {
            super( config.name, config );
        }

        /**
         * Starts this task.
         * @param onComplete Callback that will be invoked when this task has completed.
         */
        public start( onComplete: BaseTaskCompleteCallback ): void {

            this.add( new Zen.Console.RuleSetInitializationAction() );

            // Automation TODO: This might need to be moved up to be executed sooner.
            Zen.DataManager.setValue<number>( Zen.AutomationProperties.TIMERS, Zen.TimeUtilities.currentTime, Zen.AutomationTimers.INIT );

            // Make the refresh request
            this.add( new HandleRefreshStateActionBuilder() );

            // Add custom post-startup actions
            for ( let action of this._config.postStartupActions ) {
                this.add( action );
            }

            // Do console initializations based on rule set.
            this.add( new Zen.Slots.BroadcastGameSettingsAction() );
            this.add( new Zen.Console.ApplyRulesetAction() );

            // Initialize free games if in a feature where it should show
            this.add( new Zen.Slots.StartupFreeGamesAction( this._config.showFreeGamesStates ) );

            // Trigger the post-task functionality to start
            this.add( new Zen.TaskCompleteAction( onComplete, this ) );

            this.execute();
        }
    }
}