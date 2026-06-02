module Zen.Slots {

    /**
     * When executed, updates the console to its correct state based on the state and mode of the game.
     */
    export class FreeGamesUpdateConsoleAction extends Zen.BaseAction {

        private _doPreIncrement: boolean;

        /**
         * Indicates if this message handler is listening.
         */
        public isListening: boolean = true;

        /**
         * Constructs an instance of a FreeGamesUpdateConsoleAction.
         * @param doPreIncrement Indicates if this update should pre-increment the counter.
         */
        public constructor( doPreIncrement: boolean ) {
            super();

            this._doPreIncrement = doPreIncrement;

            /* DEBUG_START */
            this.debugParams = { doPreIncrement };
            /* DEBUG_END */
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            // If not currently in a feature which allows this action, complete immediately and return.
            let currentFeatureAllowed: boolean = Zen.DataManager.getValue<boolean>( FreeGamesDataKey.FREEGAMES_IS_CONSOLE_UPDATE_ALLOWED );
            if ( !currentFeatureAllowed ) {
                this.complete();
                return;
            }

            let offer = FreeGamesUtilities.getCurrentOffer();
            if ( Utilities.exists( offer ) ) {
                FreeGamesUtilities.updateConsoleForFreeGames( offer, this._doPreIncrement );
            }

            // Complete
            this.complete();
        }
    }
}