module Zen.Slots {

    /**
     * The Process Refresh Task is called immediately after the Start Game Task completes.  This processes
     * the initial packet which comes through.
     */
    export class BaseProcessRefreshTask extends Zen.BaseTask<BaseProcessRefreshTaskConfig> {

        /**
         * Constructs a new instance of this task.
         * @param config The configuration to use for this task.
         */
        public constructor( config: BaseProcessRefreshTaskConfig ) {
            super( config.name, config );
        }

        /**
         * Starts this task.
         * @param onComplete Callback that will be invoked when this task has completed.
         */
        public start( onComplete: Zen.BaseTaskCompleteCallback ): void {

            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE ) as string;

            // Indicate that this is a refresh
            this.add( new Zen.SetDataAction<boolean>( GameData.IS_REFRESH, true ) );

            // Use the appropriate refresh builder based on game state
            Zen.assert( ActionBuilders.REFRESH[gameState] !== undefined, `ActionBuilders.REFRESH not defined for gameState: ${gameState}` );
            new ActionBuilders.REFRESH[gameState]( this._actions ).execute();

            // Send analytics "game ready"
            this.add( new Zen.MessagePostAction( AnalyticsMessages.ANALYTICS_GAME_READY ) );

            // Trigger the post-task functionality to start
            this.add( new Zen.TaskCompleteAction( onComplete, this ) );

            this.execute();
        }
    }
}