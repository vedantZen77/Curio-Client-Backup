module Game.WinPresentation {

    /**
     * Defines various win presentation situations for this game which utilize different
     * win presentation control logic.
     */
    export enum Driver {

        /**
         * The win presentation situation for a looping, non-blocking win cycle.
         */
        REFRESH_LINE_CYCLE = "Game.WinPresentation.Driver.REFRESH_LINE_CYCLE",

        /**
         * The default win presentation situation, which applies when all other
         * speciailzed situations fail to meet their conditions.
         */
        BASE_NO_TRIGGER = "Game.WinPresentation.Driver.BASE_NO_TRIGGER",

        /**
         * The driver to use after cascades complete for any given spin.
         */
        CASCADES_COMPLETE = "Game.WinPresentation.Driver.CASCADES_COMPLETE",

        /**
         * The win presentation situation for a triggering outcome into a feature.
         */
        FEATURE_TRIGGER = "Game.WinPresentation.Driver.FEATURE_TRIGGER",

        /**
         * The win presentation situation to apply throughout a feature that doesn't
         * meet more specialized conditions (such as retriggers).
         */
        FEATURE_ACCUMULATION = "Game.WinPresentation.Driver.FEATURE_ACCUMULATION",

        /**
         * The win presentation situation to apply during a feature when a retrigger
         * has been encountered.
         */
        FEATURE_RETRIGGER = "Game.WinPresentation.Driver.FEATURE_RETRIGGER",
    }
}