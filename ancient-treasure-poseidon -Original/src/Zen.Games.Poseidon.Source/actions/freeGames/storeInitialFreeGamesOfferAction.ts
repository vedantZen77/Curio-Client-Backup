module Game {

    /**
     * Stores the current offer ID (at execution-time) in the game data container.
     */
    export class StoreInitialFreeGamesOfferAction extends Zen.BaseAction {

        /**
         * Stands up a new StoreInitialFreeGamesOfferAction action.
         */
        public constructor() {
            super();
        }

        /**
         * An action that, when executed, stores the current offer ID (at execution-time) in the game data container.
         * This action completes immediately.
         */
        public execute(): void {
            Zen.DataManager.setValue( General.Data.INITIAL_FREE_GAMES_OFFER, Zen.Slots.FreeGamesUtilities.getCurrentOffer() );
            this.complete();
        }
    }
}