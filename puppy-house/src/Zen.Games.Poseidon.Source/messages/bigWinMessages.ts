module Game.BigWin {

    /**
     * Big win operations.
     */
    export enum Operations {

        /**
         * Triggers the big win presentation to begin its outro animation.
         */
        DO_OUTRO = "Game.BigWin.Operations.DO_OUTRO",

        /**
         * Triggers big win elements to fade out upon presentation completion.
         */
        DO_FADE_OUT = "Game.BigWin.Operations.DO_FADE_OUT",
    }
}