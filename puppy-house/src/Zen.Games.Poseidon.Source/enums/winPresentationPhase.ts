module Game.WinPresentation {

    /**
     * Defines phases of a win presentation as used in this game.
     */
    export enum Phase {

        /**
         * Phase in which the countup starts.  Unlike other phases, this one is complete immediately,
         * but allows for sequencing among the other phases as needed by the game.
         */
        START_COUNTUP = "Game.WinPresentation.Phase.START_COUNTUP",

        /**
         * In win presentation summary phase.
         */
        SUMMARY = "Game.WinPresentation.Phase.SUMMARY",

        /**
         * In win presentation cycle phase.
         */
        WIN_SEQUENCES = "Game.WinPresentation.Phase.WIN_SEQUENCES",

        /**
         * In trigger presentation cycle phase.
         */
        TRIGGER = "Game.WinPresentation.Phase.TRIGGER",
    }
}