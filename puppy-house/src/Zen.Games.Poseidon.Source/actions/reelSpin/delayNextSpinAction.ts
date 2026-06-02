/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * Delays based on whether there were winnings in the previous round.
     */
    export class DelayNextSpinAction extends Zen.TimerSecondsAction {

        /**
         * Creates a new DelayNextSpinAction action.
         * @param name The name of this timer - must be unique.
         * @param spinResult The spin result which will determine what delay to use.
         * @param winDelay The amount of time to delay in seconds if a win occurred on the previous round.
         * @param nonWinDelay The amount of time to delay in seconds if no wins occurred on the previous round.
         */
        public constructor( name: string, spinResult: Zen.Slots.ISpinResult, winDelay: number, nonWinDelay: number ) {
            let delayToUse = 0;

            // The delay should only be used in autoplay or any free spins game state or if win presentation interrupted.
            const autoPlayActive = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE );
            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );

            if ( autoPlayActive || GameDataContainer.FREE_SPINS_START_ROUND_STATES.indexOf( gameState ) !== -1 ) {
                delayToUse = ( spinResult !== undefined && spinResult.winAmount > 0 ) ? winDelay : nonWinDelay;
            }

            super( name, delayToUse );
        }

        /**
         * Override timer complete to force clear win presentation once it resolves.
         */
        private onTimerComplete(): void {
            const autoPlayActive: boolean = Boolean( Zen.DataManager.getValue( Zen.Slots.AutoPlayData.IS_ACTIVE ) );

            if ( autoPlayActive ) {
                Zen.Message.postPriority( WinPresentation.Operations.DO_CLEAR_PRESENTATION, undefined );
                Zen.Message.post( Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT, { text: 0, delay: 0.0 } );
            }

            this.complete();
        }
    }
}