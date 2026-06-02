namespace Zen.Slots.Jackpot {

    /**
     * The data representing an awarded jackpot.
     */
    export interface IJackpotAwardData {

        /**
         * The string identifier for which jackpot was won
         */
        jackpotIndex: string;

        /**
         * The amount awarded
         */
        winAmount: number;
    }
}