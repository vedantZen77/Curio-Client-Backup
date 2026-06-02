module Zen.Console {

    /**
     * When executed, will enable default console controls.
     */
    export class EnableConsoleControlsAction extends Zen.BaseAction {

        private _allowedGameStates: string[];

        /**
         * Constructs an instance of EnableConsoleControlsAction
         */
        public constructor( allowedGameStates: string[] ) {
            super();
            this._allowedGameStates = allowedGameStates;
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            let autoplayActive: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE );
            let gameState: string = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );

            let isAllowedGameState = this._allowedGameStates.indexOf( gameState ) >= 0;

            if ( !autoplayActive && isAllowedGameState ) {
                Zen.Message.postPriority( Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS );
            } else {
                Zen.Message.postPriority( Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS );
            }

            this.complete();
        }
    }
}