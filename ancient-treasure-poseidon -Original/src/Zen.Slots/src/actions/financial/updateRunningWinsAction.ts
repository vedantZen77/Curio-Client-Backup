module Zen.Slots {

    /**
     * Updates the running and total win in the game data container based on passed parameters.
     */
    export class UpdateRunningWinsAction extends Zen.BaseAction {

        private _winAmount: number;

        /**
         * Creates a new UpdateRunningWinsAction instance.
         */
        public constructor( winAmount: number ) {
            super();
            this._winAmount = winAmount;

            /* DEBUG_START */
            this.debugParams = winAmount;
            /* DEBUG_END */
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {

            if ( this._winAmount !== 0 ) {
                const runningWin = Zen.DataManager.getValue<number>( WinPresentationData.RUNNING_WIN );
                Zen.DataManager.setValue( WinPresentationData.RUNNING_WIN, runningWin + this._winAmount );

                const runningTotalWin = Zen.DataManager.getValue<number>( WinPresentationData.RUNNING_TOTAL_WIN );
                Zen.DataManager.setValue( WinPresentationData.RUNNING_TOTAL_WIN, runningTotalWin + this._winAmount );
            }

            this.complete();
        }
    }
}