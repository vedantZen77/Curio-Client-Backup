module Zen.GameServiceAdapter {

    /**
     * Enumeration of data keys that are specifically for data relating to Anvil
     */
    export enum AnvilData {

        /**
         * TRUE if ReelBet locking is available
         * @type {boolean}
         */
        IS_LOCKING_ALLOWED = "Anvil:ReelBet.IsLockingAllowed",

        /**
         * Gets the lock ID of the last spin
         * @type {string}
         */
        PREVIOUS_LOCK_ID = "Anvil:ReelBet.PreviousLockID",
    }
}