module Game.IntroScreen {

    /**
     * Intro screen operations.
     */
    export enum Operations {

        /**
         * Posted to initiate the intro screen sequence.
         */
        DO_INITIATE_INTRO_SCREEN = "Game.IntroScreen.Operations.DO_INITIATE_INTRO_SCREEN",
    }

    /**
     * Intro screen data keys.
     */
    export enum Data {
        /**
         * Whether the skip button is enabled and can be clicked.
         */
        SKIP_BUTTON_ENABLED = "Game.IntroScreen.Data.SKIP_BUTTON_ENABLED",
    }
}
