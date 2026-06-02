module Game {

    /**
     * Wrapper for sending of win presentation analytics
     */
    export class WinPresentationAnalyticsAction extends Zen.BaseAction {

        private _spinResult: Zen.Slots.ISpinResult;

        /**
         * Creates a new instance of this action.
         * @param spinResult{Zen.Slots.ISpinResult} - pass in spin results
         */
        public constructor( spinResult: Zen.Slots.ISpinResult ) {
            super();

            this._spinResult = spinResult;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            this._spinResult = undefined;
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const isInterrupted = ( Zen.DataManager.getValue<string>( Zen.Slots.WinPresentationData.WIN_PRESENTATION_INTERRUPT ) !== undefined );

            let spinType: string;

            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            switch ( gameState ) {
                case GameStates.BASE_GAME:
                case GameStates.BONUS_STARTED_BASE_GAME:
                    spinType = "base";
                    break;
                default:
                    spinType = "freeSpins";
                    break;
            }

            const betSize = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
            let analyticsParcel: any = { spinType, winMultiplier: ( this._spinResult.winAmount / betSize ), interrupted: isInterrupted };

            Zen.Message.post( Zen.AnalyticsMessages.ANALYTICS_WIN_DATA, analyticsParcel );

            this.complete();
        }
    }
}