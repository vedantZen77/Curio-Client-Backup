module Zen {
    /**
     * Enumeration of available game state data points through the Data Manager
     */
    export enum GameStateData {
        /**
         * Get/set a specific game state status
         * @param {string} param The game state name
         * @returns {string} The current status
         */
        STATE = "Zen.GameStateData.STATE",

        /**
         * Returns a collection of all the game features, and current statuses. READ ONLY.
         * @param {boolean} param If should include any features that are inactive
         * @returns {object} The collection specified above
         */
        GET_ALL = "Zen.GameStateData.GET_ALL",
    }
}