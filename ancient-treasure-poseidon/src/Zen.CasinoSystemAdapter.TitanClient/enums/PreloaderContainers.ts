module Zen.CasinoSystemAdapter {

    /**
     * Names of all the containers used by the preloader
     */
    export enum PreloaderContainer {

        /**
         * Container for the actual game
         */
        GAME = "gameContainer",

        /**
         * The main container, which contains primary and secondary preloader images
         */
        MAIN = "preloaderMainContainer",

        /**
         * Parent container for the footer
         */
        FOOTER_PARENT = "footerParentContainer",

        /**
         * Container for preloaded images
         */
        PRELOAD = "splashPreload",

        /**
         * Container for the progress bar
         */
        PROGRESS_BAR = "preloadProgressBarContainer",
    }
}