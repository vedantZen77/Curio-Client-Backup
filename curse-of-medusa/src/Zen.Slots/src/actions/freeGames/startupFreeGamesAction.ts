module Zen.Slots {

    /**
     * Initialize free games during startup sequence
     */
    export class StartupFreeGamesAction extends Zen.BaseAction {

        private _stateList: string[];

        /**
         * Constructs an instance of a FreeGamesAction.
         */
        public constructor( stateList: string[] ) {
            super();

            this._stateList = stateList;
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            const showFreeGames = Zen.ArrayUtilities.contains( this._stateList, gameState );

            // Initialize free games if in a feature where it should show
            if ( showFreeGames ) {
                let queue: ActionQueue = new ActionQueue( "StartupFreeGamesAction" );

                queue.add( new Zen.Slots.FreeGamesRefreshAction() );

                queue.add( new Zen.CallbackAction( this.complete.bind( this ) ) );

                queue.execute();
            } else {
                // Complete
                this.complete();
            }
        }
    }
}