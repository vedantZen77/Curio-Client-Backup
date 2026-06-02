module Zen.GameServiceAdapter {

    /**
     * The ASF credit type. Used by free games; enumeration currently not available as
     * free games parsing is incomplete.
     */
    export enum ASFCreditType {

        /**
         * Free games wins affect the standard credit balance
         */
        CREDITS = "Credits",

        /**
         * Free games wins affect the bonus balance
         */
        BONUS = "Bonus",
    }
}