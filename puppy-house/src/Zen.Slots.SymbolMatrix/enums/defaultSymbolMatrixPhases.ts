module Zen.Slots {

    /**
     * Default phases that a SymbolMatrix can be in. Note that these aren't required,
     * the user can set their own modes for game-specific needs. These are supplied
     * as a convenience and to avoid hard-coded strings.
     */
    export enum DefaultSymbolMatrixPhases {

        /**
         * Typically entails a reel is in a "start spin" phase.
         */
        START = "start",

        /**
         * Typically entails a reel is in a "stop spin" phase.
         */
        STOP = "stop",

        /**
         * Typically entails a symbol or symbol group is curently being inserted.
         */
        INSERT = "insert",

        /**
         * Used when new symbols are inserted after removal and cascades.
         */
        INSERT_NEW = "insertNew",

        /**
         * Typically entails a symbol or symbol group is curently being removed.
         */
        REMOVE = "remove",

        /**
         * Typically entails a symbol or symbol group is curently being cascaded.
         */
        CASCADE = "cascade",

        /**
         * Typically entails a symbol or symbol group is curently being released.
         */
        RELEASE = "release",

        /**
         * Typically entails a symbol or symbol group passing through the vis area.
         */
        TRANSIT = "transit",

        /**
         * Phase representing a reel "nudging" action.
         */
        NUDGE = "nudge"
    }

}