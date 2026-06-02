/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../../../Zen.GameServiceAdapter.Anvil/AnvilClient.ts" />

module Game {

    /**
     * When executed, updates the console to its correct state based on the state and mode of the game.
     */
    export class UpdateConsoleStateAction extends Zen.BaseAction {

        /**
         * Constructs an instance of a UpdateConsoleStateAction.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            const gameState: string = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE ) as string;
            const isFreeGames: boolean = Zen.DataManager.getValue( Zen.Slots.BetData.OFFER_ID ) !== undefined;
            const isPracticeMode: boolean = Zen.DataManager.getValue( Zen.Slots.ClientData.IS_PRACTICE_MODE );

            // Post console state
            switch ( gameState ) {
                case GameStates.BASE_GAME:
                case GameStates.BONUS_COMPLETE_BASE_GAME:
                case GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME:
                case GameStates.FREE_SPINS_COMPLETE:
                case GameStates.SUPER_FREE_SPINS_COMPLETE:
                case GameStates.MAX_FREE_SPINS_COMPLETE:
                    Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.CONSOLE_STATE_BASE );
                    Zen.Message.postPriority( Zen.Console.ConsoleMessage.SHOW_BUTTERFLY );
                    break;
                case GameStates.FREE_SPINS_STARTED:
                    // Only set console to freespins if coming from FreeSpinsChoice (after option selection)
                    // If coming from BaseGame, it will transition to FREE_SPINS_CHOICE_STARTED
                    const slotResult = Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilSlotResult>(
                        Zen.GameServiceAdapter.ASFCollection.SLOT_RESULTS
                    );
                    if (slotResult && slotResult.currentStage === "FreeSpinsChoice") {
                        Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.CONSOLE_STATE_FREESPINS );
                    } else {
                        // Coming from BaseGame - console should remain in base state until choice is made
                        Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.CONSOLE_STATE_BASE );
                    }
                    break;
                case GameStates.FREE_SPINS_CHOICE_STARTED:
                case GameStates.FREE_SPINS_CHOICE:
                    // Console should hide idle base messages during choice menu
                    Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.CONSOLE_STATE_PICKS );
                    break;
                case GameStates.FREE_SPINS:
                case GameStates.BONUS_COMPLETE_FREE_SPINS:
                case GameStates.SUPER_FREE_SPINS_STARTED:
                case GameStates.SUPER_FREE_SPINS:
                case GameStates.MAX_FREE_SPINS_STARTED:
                case GameStates.MAX_FREE_SPINS:
                    Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.CONSOLE_STATE_FREESPINS );
                    break;
                case GameStates.BONUS_STARTED_BASE_GAME:
                case GameStates.BONUS_STARTED_FREE_SPINS:
                case GameStates.BONUS_ACTIVE:
                case GameStates.BONUS_ACTIVE_FREE_SPINS:
                    Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.CONSOLE_STATE_BASE );
                    Zen.Message.postPriority( Zen.Console.ConsoleMessage.HIDE_BUTTERFLY );
                    break;

            }

            // Post console mode
            if ( isPracticeMode ) {
                Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.CONSOLE_MODE_DEMO );
            } else if ( isFreeGames ) {
                Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.CONSOLE_MODE_FREEGAMES );
                Zen.Message.postPriority(  Zen.Console.ConsoleStateMessage.HIDE_OUTER_BUY_BUTTON );
            }  else if(!isFreeGames){
                Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.SHOW_OUTER_BUY_BUTTON );
            }
            else {
                Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.CONSOLE_MODE_REAL );
            }

            // *** This is extremely V-specific, for now
            if ( Zen.DataManager.getValue( Zen.Slots.CasinoAdapterData.PLAY_FOR_REAL_ENABLED ) ) {
                Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.PLAY_FOR_REAL_ENABLED );
            } else {
                Zen.Message.postPriority( Zen.Console.ConsoleStateMessage.PLAY_FOR_REAL_DISABLED );
            }

            // Complete
            this.complete();
        }
    }
}