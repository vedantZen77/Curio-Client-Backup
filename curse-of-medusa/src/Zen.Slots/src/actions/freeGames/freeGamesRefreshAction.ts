module Zen.Slots {

    /**
     * Initializes free games on refresh
     */
    export class FreeGamesRefreshAction extends Zen.BaseAction {

        private _actions: ActionQueue;

        /**
         * Creates a new FreeGamesRefreshAction instance.
         */
        public constructor() {
            super();

            this._actions = new ActionQueue( "freeGamesRefresh" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            // Tell the free games manager that we are in the refresh state.
            Zen.DataManager.setValue<boolean>( Zen.Slots.FreeGamesDataKey.FREEGAMES_IS_REFRESH, true );

            // Conditionally update free games counter and console state
            this._actions.add( new Zen.Slots.FreeGamesUpdateConsoleAction( false ) );

            // Free games check and rubbish bin visibility handling
            this._actions.add( new Zen.Slots.FreeGamesAction() );

            // Complete the action
            this._actions.add( new Zen.CallbackAction( this.complete.bind( this ) ) );

            this._actions.execute();
        }
    }
}