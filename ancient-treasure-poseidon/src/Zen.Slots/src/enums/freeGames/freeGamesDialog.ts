module Zen {

    /**
     * A collection of free games dialogs.
     */
    export enum FreeGamesDialog {

        /**
         * Free games complete w/ more offers, NO wins. Buttons: none.
         */
        DIALOG_FREEGAMES_COMPLETE = "DIALOG_FREEGAMES_COMPLETE",

        /**
         * Free games complete w/ NO more offers, NO wins. Buttons: none.
         */
        DIALOG_FREEGAMES_COMPLETE_ALL = "DIALOG_FREEGAMES_COMPLETE_ALL",

        /**
         * Free games complete w/ more offers, WITH wins. Buttons: [BACK], [NEXT]
         */
        DIALOG_FREEGAMES_COMPLETE_WINS = "DIALOG_FREEGAMES_COMPLETE_WINS",

        /**
         * Free games complete w/ NO more offers, WITH wins. Buttons: [BACK]
         */
        DIALOG_FREEGAMES_COMPLETE_ALL_WINS = "DIALOG_FREEGAMES_COMPLETE_ALL_WINS",

        /**
         * On refresh, free games available, NO current free game. Buttons: [PLAY NOW], [PLAY LATER]
         */
        DIALOG_FREEGAMES_AWARDED = "DIALOG_FREEGAMES_AWARDED",

        /**
         * On refresh, free games available, in the middle of a free game. Buttons: [RESUME]
         */
        DIALOG_FREEGAMES_RESUME = "DIALOG_FREEGAMES_RESUME",

        /**
         * Free games discard warning (prompt, are you sure?). Buttons: [KEEP], [DISCARD]
         */
        DIALOG_FREEGAMES_DISCARD = "DIALOG_FREEGAMES_DISCARD",

        /**
         * Free game expired. Buttons: [CONTINUE]
         */
        DIALOG_FREEGAMES_EXPIRED = "DIALOG_FREEGAMES_EXPIRED",

        /**
         * On refresh, free games available, in the middle of a free game, clicked bottom control. Buttons: none
         */
        DIALOG_FREEGAMES_REMAINING = "DIALOG_FREEGAMES_REMAINING",
    }
}