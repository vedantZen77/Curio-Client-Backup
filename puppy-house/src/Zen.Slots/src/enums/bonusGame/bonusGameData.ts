module Zen.Slots {

    /**
     * Enumeration of data keys related to bonus games
     * 
     * Proper use of the following: To retrieve any one of these values, make the following method call... For example:
     *      Zen.DataManager.getValue( Zen.Slots.BonusGameData.CURRENT_GAME );
     */
    export enum BonusGameData {

        /**
         * Returns the current bonus game
         * @type {IBonusGame}
         */
        CURRENT_GAME = "BonusGame.Current",

        /**
         * Returns all bonus games known
         * @type {IBonusGame[]}
         */
        ALL_GAMES = "BonusGame.AllGames",
    }
}