/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * Initializes the Console when the game is starting up.
     */
    export class InitializeConsoleAction extends Zen.BaseAction {

        /**
         * Constructs a new instance of this action.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const gameState: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT, gameState );
            const winAmountThisSpin = GameUtilities.getSpinWinAmount( gameState );
            const winAmountFromCascades = GameUtilities.getCascadesWinAmount();

            // Set values on game model
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.WIN_AMOUNT_SHOWN, winAmountThisSpin );
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.RUNNING_WIN, winAmountFromCascades );
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN, spinResult.totalWinAmount );

            // Update the console win amount with the win amount from the last spin result
            switch ( gameState ) {

                case GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME:
                case GameStates.FREE_SPINS_COMPLETE:
                    Zen.Message.postPriority( Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT, { text: spinResult.totalWinAmount } );
                    break;

                default:
                    Zen.Message.postPriority( Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT, { text: winAmountThisSpin } );
                    break;
            }

            Zen.Message.postPriority( Zen.Slots.FinancialMessage.SHOW_PACKET_BALANCE );

            // If in feature, send GAMEPLAY_START to suppress fullscreen functionality
            if (
                Zen.ArrayUtilities.contains( GameDataContainer.IN_FEATURE_ON_LOAD_STATES, gameState )
            ) {
                Zen.Message.postPriority( Zen.ClientServiceMessage.GAMEPLAY_START, true );
            }

            // Complete
            this.complete();
        }
    }
}