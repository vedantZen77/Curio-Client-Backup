module Game {

    /**
     * The FinishBonusTask is executed when the pick bonus messages its completion.
     * This shares the same base class and configuration as FinishRoundTask.
     */
    export class FinishBonusTask extends Zen.BaseTask<FinishBonusTaskConfig> {

        /**
         * The data context representing the round being completed.
         * This is generated anew each time the task starts.
         */
        protected _roundContext: FinishBonusContext;

        /**
         * Creates a new FinishBonusTask.
         * @param config The configuration to use for this task.
         */
        public constructor( config: FinishBonusTaskConfig ) {
            super( config.name, config );
        }

        /**
         * Starts this task.
         * @param onComplete Callback that can be invoked when this task has completed.
         */
        public start( onComplete: Zen.BaseTaskCompleteCallback ): void {

            this.clear();

            this._roundContext = new FinishBonusContext( this._config );

            // Add the game-state-specific post-pick bonus action builder
            // NOTE: This lookup (intentionally) assumes there is a mapping for the current game state
            this.add( new ActionBuilders.FINISH_BONUS[this._roundContext.gameState]( this._roundContext ) );

            // Trigger whatever the post-task functionality is to start
            this.add( new Zen.TaskCompleteAction( onComplete, this ) );

            this.execute();
        }
    }
}