module Zen.Slots {

    /**
     * Container for reel state information
     */
    export interface IReelState {

        /**
         * (Optional) ID of the current reelset
         */
        readonly reelSet?: string;

        /**
         * (Optional) ID of the next reelset
         */
        readonly nextReelSet?: string;

        /**
         * Array of reel stop positions
         */
        readonly reelStops: number[];

        /**
         * Array of symbols in the vis area
         */
        readonly symbolList: string[];

        /**
         * Array of symbol positions that are considered "wild"
         */
        readonly wildSymbols?: number[];

        /**
         * Collection of visible areas. Used primarily by Quantum
         */
        readonly visAreas?: Dictionary<string[]>;
    }
}