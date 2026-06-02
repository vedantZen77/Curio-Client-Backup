module Zen.Slots {

    /**
     * Commonly-used game-levle messages.
     */
    export enum GameMessages {

        /** 
         * Hides the tutorial panel. 
         */
        HIDE_TUTORIAL_PANEL = "HIDE_TUTORIAL_PANEL",

        /**
         * Resets the game model state of a round, this occurs when starting a new round.
         */
        RESET_ROUND_STATE = "SlotGame:ResetRoundState",

        /**
         * Forces the Music Layer Handler behaviour to check current game state and adjust the music accordingly.
         */
        MUSIC_LAYER_TRIGGER = "MUSIC_LAYER_TRIGGER",

        /**
         * Send GAMEPLAY_STOP and GAMEPLAY_ROUND_COMPLETE, which are necessary for proper balance updates in certain
         * environments.
         * 
         * NOTE: ADJUST_BALANCE calls must happen BEFORE this is called at the end of the round, and this can only be called
         * per wager, in base game or in free spins complete.
         */
        SEND_GAMEPLAY_STOP = "SEND_GAMEPLAY_STOP",
    }
}