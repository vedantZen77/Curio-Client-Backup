module Game {

    /**
     * A pick bonus handler which listens for any pick being made and displays the daisy wheel if the pick takes too long.
     */
    export class DaisyWheelPickHandler extends Zen.BaseSubscribable implements Zen.PickBonus.IPickBonusPickHandler {

        private static _daisyWheelTimerName: string = "DaisyWheelOnPickHoldTime";

        /**
         * How long we must go before receiving info about the pick being completed before displaying the daisy wheel.
         */
        protected _delayBeforeDaisyWheel: number;

        /**
         * The messages to send when the daisy wheel starts. May not exist.
         */
        protected _messagesOnDaisyWheelStart: Zen.MessagePackage[];

        /**
         * The signal which is emitted from when this handler finishes picking.
         */
        public onPickHandlingComplete: Zen.BaseSignal = new Zen.BaseSignal();

        /**
         * The type name used to stand up an instance of this pick handler from configuration.
         */
        public type: string = "daisyWheelOnPick";

        /**
         * Called by pick managers when one of their items should be reset to its default, unselected state.
         * This is called both after each pick bonus completes and when starting the first pick bonus of a session.
         * @param item The item whose state should be reset.
         */
        public onReset( item: Zen.PickBonus.PickBonusItem ): void {
        }

        /**
         * Called by pick managers when one of their items is selected for pick, right before the pick request is sent.
         * @param item The game object representing the item that was selected to be picked.
         */
        public onPrePick( item: Zen.PickBonus.PickBonusItem ): void {
            Zen.TimerManager.startTimer( DaisyWheelPickHandler._daisyWheelTimerName, this._delayBeforeDaisyWheel, () => {
                Zen.Message.postPriority( Zen.DaisyWheelMessages.DAISY_WHEEL_ROTATION, true );
                Zen.Message.postPriority( Zen.DaisyWheelMessages.DAISY_WHEEL_ON );
                Zen.Message.postPackages( this._messagesOnDaisyWheelStart );
            } );
        }

        /**
         * Called by pick managers when one of their items is successfully picked, after the server response comes in.
         * @param item The game object representing the item that was successfully picked.
         * @param pick The resulting pick data, parsed from the server response.
         * @param immediate (Optional) Whether or not to immediately snap to the picked state on the target item.
         *  This will be 'true' on refresh. The way in which this is utilized is up to each pick handler.
         */
        public onPick( item: Zen.PickBonus.PickBonusItem, pick: Zen.Slots.IBonusPick, immediate?: boolean ): void {
            if ( Zen.TimerManager.timerExists( DaisyWheelPickHandler._daisyWheelTimerName ) ) {
                Zen.TimerManager.stopTimer( DaisyWheelPickHandler._daisyWheelTimerName );
            }

            Zen.Message.postPriority( Zen.DaisyWheelMessages.DAISY_WHEEL_OFF );
            this.onPickHandlingComplete.emit();
        }

        /**
         * Triggered when parameters from config should be applied to this pick handler.
         * @param params The parameters from config to apply to this object.
         */
        public applyParams( params: any ): void {
            if ( params.delayBeforeDaisyWheel === undefined ) {
                throw new Zen.MissingConfigFieldError( this, "DaisyWheelPickHandler", "delayBeforeDaisyWheel" );
            }

            this._delayBeforeDaisyWheel = Number( params.delayBeforeDaisyWheel );
            this._messagesOnDaisyWheelStart = Zen.MessagePackage.fromJsonArray( params.messagesOnDaisyWheelStart );
        }
    }

    Zen.Factory.register( DaisyWheelPickHandler, "daisyWheelOnPick" );
}
