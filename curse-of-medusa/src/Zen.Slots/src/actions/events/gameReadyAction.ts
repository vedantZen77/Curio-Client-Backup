module Zen.Slots {

    /**
     * Sets the "game ready" state, if it hasn't been set already
     */
    export class GameReadyAction extends Zen.BaseAction {

        private _delay: number;

        /**
         * Creates a new GameReadyAction instance.
         * @param delay The time, in seconds, to delay the send of GAME_READY
         */
        public constructor( delay?: number ) {
            super();

            this._delay = delay;

            /* DEBUG_START */
            this.debugParams = { delay };
            /* DEBUG_END */
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            if ( !Zen.DataManager.getValue<boolean>( GameData.GAME_READY ) ) {
                Zen.DataManager.setValue<boolean>( GameData.GAME_READY, true );

                if ( this._delay > 0 ) {
                    TimerManager.startUniqueTimer( "GameReady", this._delay, this.sendGameReady.bind( this ) );
                } else {
                    this.sendGameReady();
                }
            }

            this.complete();
        }

        private sendGameReady(): void {
            DataManager.setValue<number>( AutomationProperties.TIMERS, TimeUtilities.currentTime, AutomationTimers.GAME_READY );
            Zen.Message.postPriority( Zen.ClientServiceMessage.GAME_READY );
        }
    }
}