namespace Zen.Slots.Jackpot {

    /**
     * The current context of the jackpot and its tokens.
     */
    export interface IJackpotContext {

        /**
         * The visual growth level of the jackpot contents
         */
        jackpotGrowthTier: number;

        /**
         * The number of tokens deposited in the pot, contributing to the next growth level
         */
        numberTokensDeposited: number;

        /**
         * The location indices of the currently awarded tokens, not yet deposited into the pot
         */
        awardedTokenIndices: number[];
    }
}