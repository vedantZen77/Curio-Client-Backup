/// <reference path="IProgressiveJackpot.ts" />
/// <reference path="IProgressiveWin.ts" />

module Zen.Slots {

    /**
     * Container for all progressive data
     */
    export interface IProgressiveState {

        /**
         * The minimum polling time
         */
        readonly minPoll: number;

        /**
         * The client offset
         */
        readonly clientOffset: number;

        /**
         * Array of progressive jackpots
         */
        readonly jackpots: IProgressiveJackpot[];

        /**
         * (Optional) Array of progressive jackpot wins for the current user
         */
        readonly wins?: IProgressiveWin[];

        /**
         * (Optional) Array of progressive jackpot wins in Free Games for the current user
         */
        readonly freeGameWins?: IProgressiveWin[];
    }
}