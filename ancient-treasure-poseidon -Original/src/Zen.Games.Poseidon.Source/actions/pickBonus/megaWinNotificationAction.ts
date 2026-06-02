module Game {

    /**
     * Determines if a Mega Win notification is pending and halts execution until the notification is closed, if necessary.
     * NOTE: Here, Mega Win referrers to V/Titan terminology.
     */
    export class MegaWinNotificationAction extends Zen.BaseAction {

        private static readonly TIMER_NAME: string = "megaWinNotificationActionTimer";

        private _delay: number;

        /**
         * Builds a MegaWinNotificationAction
         * @param delay An optional delay between posting "Zen.Slots.ProgressiveMessage.SHOW_MEGA_WIN" and completing the action.
         */
        public constructor( delay: number = 0 ) {
            super();
            this._delay = delay;
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            if ( Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.AUTO_CASHED_IN_BALANCE ) > 0 ) {
                Zen.Message.postPriority( Zen.Slots.ProgressiveMessage.MEGA_WIN_TRIGGERED );
            }

            let isMegaWinPending = Zen.DataManager.getValue<boolean>( Zen.Slots.ProgressiveData.IS_MEGA_WIN_PENDING );
            if ( isMegaWinPending ) {
                Zen.Message.post( Zen.Slots.ProgressiveMessage.SHOW_MEGA_WIN );
                if ( this._delay > 0 ) {
                    Zen.TimerManager.startTimer( MegaWinNotificationAction.TIMER_NAME, this._delay, this.onMegaWinComplete.bind( this ) );
                } else {
                    this.subscribe( Zen.Slots.ProgressiveMessage.MEGA_WIN_COMPLETE, this.onMegaWinComplete.bind( this ) );
                }
            } else {
                this.complete();
            }
        }

        /**
         * Skips this action. Does not call onActionComplete on the queue which owns this action.
         */
        public skip(): void {
            super.skip();
            Zen.TimerManager.stopTimer( MegaWinNotificationAction.TIMER_NAME );
        }

        private onMegaWinComplete( msg?: Zen.IMessage ): boolean {
            this.complete();
            return true;
        }
    }
}