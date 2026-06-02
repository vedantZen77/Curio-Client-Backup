module Zen.Slots {

    /**
     * Handles the "load complete" event
     */
    export class LoadCompleteAction extends Zen.BaseAction {

        private _actions: ActionQueue;

        private _loadRemainingDelay: number;

        /**
         * Constructs a new instance of this action.
         * @param loadRemainingDelay (Optional) Time to wait before game starts loading all remaining assets
         */
        public constructor( loadRemainingDelay?: number ) {
            super();

            this._loadRemainingDelay = loadRemainingDelay;
            if ( ( this._loadRemainingDelay === undefined ) || ( this._loadRemainingDelay <= 0 ) ) {
                this._loadRemainingDelay = 0.01;
            }

            this._actions = new ActionQueue( "loadComplete" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );

            this.debugParams = { loadRemainingDelay };
            /* DEBUG_END */
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            // Send the "load complete"
            this._actions.add( new Zen.MessagePostAction( Zen.ClientServiceMessage.LOAD_COMPLETE ) );

            this._actions.add( new Zen.CallbackAction( this.doLoadRemainingAssets.bind( this ) ) );

            // Show console
            this._actions.add( new Zen.MessagePostAction( "CONSOLE_ON", undefined, true ) );
            this._actions.add( new Zen.Slots.BroadcastGameSettingsAction() );
            this._actions.add( new Zen.Console.ApplyRulesetAction() );

            this._actions.add( new Zen.CallbackAction( this.complete.bind( this ) ) );

            this._actions.execute();
        }

        /**
         * Skip this action
         */
        public skip(): void {
            if ( this._actions ) {
                this._actions.skip();
            }
            super.skip();
        }

        /**
         * Notify AssetManager that game is started. This is used to defer certain assets, like sounds,
         * to load only when the feature screen is gone and the game is ready to play.
         */
        private doLoadRemainingAssets(): void {
            Zen.TimerManager.startUniqueTimer(
                Zen.AssetManager.Messages.LoadRemainingAssets,
                this._loadRemainingDelay,
                () => {
                    Zen.AssetManager.createVirtualAssetSet( Zen.Slots.AssetSetNames.GAME_STARTED, true );
                    Zen.Message.post( Zen.AssetManager.Messages.LoadRemainingAssets );

                    Zen.DataManager.setValue<number>( Zen.AutomationProperties.TIMERS, Zen.TimeUtilities.currentTime, "loadRemaining" );
                }
            );
        }
    }
}