
/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * Wrapper for all of win presentation
     */
    export class WinPresentationAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;
        private _context: WinPresentationContext;
        private _spinButtonShouldEnable: boolean;

        /**
         * Creates a new instance of this action.
         * @param context The data context for this win presentation.
         */
        public constructor( context: WinPresentationContext ) {
            super();

            this._context = context;
            this._actions = new Zen.ActionQueue( "WinPresentation" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            this._context = undefined;

            if ( Zen.Utilities.exists( this._actions ) ) {
                this._actions.skip();
                this._actions = undefined;
            }
        }

        /**
         * Skips this action. Does not trigger `complete` of this action.
         */
        public skip(): void {
            this._actions.skip();
            super.skip();
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );

            if ( this._context.isRefresh && ( gameState === GameStates.FREE_SPINS_COMPLETE ) ) {
                this.complete();
                return;
            }

            // This is a non final respin
            if ( this._spinButtonShouldEnable ) {

                // Unlock the spin button and console so they can be used to interrupt the win presentation that has just started and
                // be used to place a new bet/start a new spin. This should always be done after starting to listen for the interrupt.

                const autoPlayActive: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE );
                if ( !autoPlayActive ) {

                    // Notify the spin button that the game is ready for input
                    Zen.Message.postPriority( Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
                        { newState: Zen.Console.SpinButtonStates.STATE_READY_TO_SPIN } );

                    // Notify the console bar that the game is ready for input
                    Zen.Message.postPriority( Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS );
                } else {
                    // In autoplay, the spin button should not be available.
                    Zen.Message.postPriority( Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
                        { newState: Zen.Console.SpinButtonStates.STATE_DISABLED } );
                }
            }

            // Skip if no win
            if ( this._context.spinResult.winAmount === 0 ) {
                this.complete();
                return;
            }

            // Trigger the evaluation to determine which win presentation situation has occurred
            const situationalDriverName = Zen.DataManager.getValue<string>( WinPresentation.Data.SITUATIONAL_DRIVER_NAME, this._context );

            // Skip if evaluation didn't yield anything
            if ( !Zen.Utilities.exists( situationalDriverName ) ) {
                this.complete();
                return;
            }

            // Update the context with the situation so that the win pres manager can present appropriately
            this._context.driverName = situationalDriverName;

            this._actions.clear();

            if ( !this._context.isRefresh ) {
                this._actions.add( new Zen.MessagePostAction( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_SCRIM_ACTIVE, undefined, true ) );
            }

            const presentationCompleteListener = new Zen.MessageListener( WinPresentation.Notifications.ON_PRESENTATION_COMPLETED );

            this._actions.add( new Zen.MessageListenerStartAction( presentationCompleteListener ) );
            this._actions.add( new Zen.MessagePostAction( WinPresentation.Operations.DO_START_PRESENTATION, this._context, true ) );
            this._actions.add( new Zen.MessageListenerWaitAction( presentationCompleteListener ) );

            this._actions.add( new Zen.MessagePostAction( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_SCRIM_INACTIVE, undefined, true ) );

            if ( !this._context.isRefresh && ( this._context.spinResult.winAmount > 0 ) ) {
                this._actions.add( new WinPresentationAnalyticsAction( this._context.spinResult ) );
            }

            this._actions.add( new Zen.CallbackAction( this.complete.bind( this ) ) );

            this._actions.execute();
        }
    }
}