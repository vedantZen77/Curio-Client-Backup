module Game {

    /**
     * Action that controls the retrigger sequence
     */
    export class RetriggerAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;
        private _freeSpinsAwarded: number;

        /**
         * Creates a new instance of this action
         */
        public constructor( freeSpinsAwarded: number ) {
            super();

            this._freeSpinsAwarded = freeSpinsAwarded;
            this._actions = new Zen.ActionQueue( "Retrigger" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */
        }

        /**
         * Cleans up references held by this action.
         */
        public destroy(): void {
            super.destroy();
            if ( this._actions !== undefined ) {
                this._actions.destroy();
                this._actions = undefined;
            }
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const dataConfig = Zen.DataManager.getValue<GameDataConfig>( General.Data.DATA_CONFIG );
            const hasRetriggerContainer = ( dataConfig.retriggerSymbolContainer !== undefined );
            let retriggerSymbolIndices: number[];

            this._actions.clear();
            this._actions.add( new Zen.MessagePostAction( Transition.Operations.DO_SET_RETRIGGER_TEXT, { text: `+${this._freeSpinsAwarded}` } ) );
            this._actions.add( new ApplyGameTimingAction( "delayBeforeRetrigger" ) );

            // Move retrigger symbols to new layer if configured.
            if ( hasRetriggerContainer ) {
                retriggerSymbolIndices = GameUtilities.getBonusMatrixScatterSymbolPositions();
                this._actions.add( new MoveSymbolsToSymbolContainerAction(
                    GameDataContainer.BONUS_SYMBOL_MATRIX_NAME,
                    retriggerSymbolIndices,
                    dataConfig.retriggerSymbolContainer
                ) );
            }

            this._actions.add( new Zen.MessagePostAction( Transition.Operations.DO_FREE_SPINS_RETRIGGER ) );
            this._actions.add( new Zen.MessageListenAction( Transition.Notifications.ON_FREE_SPINS_RETRIGGER_COMPLETE ) );

            // Move retrigger symbols back to symbol matrix.
            if ( hasRetriggerContainer ) {
                this._actions.add( new MoveSymbolsToSymbolContainerAction( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME, retriggerSymbolIndices ) );
            }

            this._actions.add( new SetFreeSpinsSpinCountMeterAction( false ) );
            this._actions.add( new Zen.CallbackAction( this.complete.bind( this ) ) );
            this._actions.execute();
        }

        /**
         * Skips this action. Does not trigger `complete` of this action.
         */
        public skip(): void {
            this._actions.skip();
            super.skip();
        }
    }
}