module Zen.Slots {

    /**
     * Enumeration of data keys that can be requested from the game service adapter, and are specifically relating to progressive jackpots.
     * All these values should be READ ONLY.
     *
     * Proper use of the following: To retrieve any one of these values, make the following method call... For example:
     *      Zen.DataManager.getValue( Zen.Slots.ProgressiveData.JACKPOTS );
     *      Zen.DataManager.getValue( Zen.Slots.ProgressiveData.WINS );
     */
    export enum ProgressiveData {

        /**
         * Flag to indicate if the game features one or more progressive jackpots
         * @type {boolean}
         */
        HAS_PROGRESSIVE = "Progressives.HasProgressive",

        /**
         * Whether a mega win notification needs to be displayed or not
         * NOTE: Here mega win refers to Derivco terminology
         * @type {boolean}
         */
        IS_MEGA_WIN_PENDING = "Progressives.IsMegaWinPending",

        /**
         * Get the list of progressive jackpots currently available
         * @type {IProgressiveJackpot[]}
         */
        JACKPOTS = "Progressives.Jackpots",

        /**
         * Get the list of all the progressive jackpot wins
         * @type {IProgressiveWin[]}
         */
        WINS = "Progressives.Wins",

        /**
         * Get the current progressive state
         * @type {IProgressiveState}
         */
        STATE = "Progressives.State",
    }
}