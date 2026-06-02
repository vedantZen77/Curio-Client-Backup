module Zen.Slots {

    /**
     * The context to request anticipation state
     */
    export class AnticipationContext {

        /**
         * The group ID to use in the anticipation calculation
         */
        public group: string;

        /**
         * (Optional) The spin result to analyze. If not provided, will pull from game state.
         */
        public spinResult?: ISpinResult;

        /**
         * (Optional) The cascade index to analyze. If not provided, will use the initial reel stops of the spin result.
         */
        public cascadeIndex?: number;

        /**
         * (Optional) The indices of the symbol cells within each group to evaluate for anticipation.
         * Allows you to read only portions of each symbol group.
         */
        public symbolIndicesToEvaluate?: number[];

        /**
         * (Optional) A list of symbols to draw from for analyzing anticipation instead of drawing from those in the spin result.
         * Not valid for cascading games.
         */
        public symbolListOverride?: string[];

        /**
         * (Optional) Already landed symbol groups. Currently Reel anticipation only. Used to give proper counts per symbol group. 
         * Already landed groups will increase counts for all previous matching groups.
         */
        public alreadyLandedSymbolGroupIndices?: number[];
    }
}