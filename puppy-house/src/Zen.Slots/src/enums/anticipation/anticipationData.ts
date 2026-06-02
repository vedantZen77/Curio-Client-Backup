module Zen.Slots {

    /**
     * Enumeration of data keys related to anticipation
     */
    export enum AnticipationData {

        /**
         * Get/set the array of anticipation states
         * @param {AnticipationContext} data The context to analyze
         * @type {Dictionary<string[]>} A dictionary, keyed by reel IDs, that defines which anticipation states are active per reel.
         */
        STATE = "Anticipation.State",

        /**
         * The symbols involved in the current anticipation, if any. Returns the symbols for the most recent anticipation evaluated by requesting STATE.
         * @type {Dictionary<string[][]>} A dictionary, keyed by reel IDs, that defines which anticipation states are active per cell within each reel.
         */
        SYMBOLS = "Anticipation.Symbols",

        /**
         * The amount of symbols that met matching criteria in a @type {Dictionary<string[]>} a dictionary,
         * where the key is the anticipation id and value is the count.
         * Will be undefined if there is no current anticipation.
         */
        COUNT = "Anticipation.Count"
    }
}
