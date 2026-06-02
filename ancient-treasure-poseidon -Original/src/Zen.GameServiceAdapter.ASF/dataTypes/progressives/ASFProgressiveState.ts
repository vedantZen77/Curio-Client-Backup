module Zen.GameServiceAdapter {

    /**
     * Container for progressive jackpot state
     */
    export class ASFProgressiveState implements Zen.Slots.IProgressiveState {

        /**
         * The minimum polling time
         */
        public minPoll: number;

        /**
         * The client offset
         */
        public clientOffset: number;

        /**
         * Array of progressive jackpots
         */
        public jackpots: Zen.Slots.IProgressiveJackpot[];

        /**
         * Array of progressive jackpot wins for the current user
         */
        public wins: Zen.Slots.IProgressiveWin[];

        /**
         * Array of progressive jackpot free game wins for the current user
         */
        public freeGameWins?: Zen.Slots.IProgressiveWin[];
    }
}