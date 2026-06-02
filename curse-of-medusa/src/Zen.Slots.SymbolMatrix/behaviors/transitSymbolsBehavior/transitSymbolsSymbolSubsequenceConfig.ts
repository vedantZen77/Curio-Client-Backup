module Zen.Slots {

    /**
     * Contains a symbol subsequence and the weight deltas used to adjust the weights of the indices in the entire symbol
     * sequence based on their relative locations to the found subsequence.
     */
    export class TransitSymbolsSymbolSubsequenceConfig {

        /** A list of symbols to search for in the current symbol sequence */
        public symbolSubsequence: string[];

        /**
         * A map of weight deltas to apply to the weights of the symbol sequence indices, relative to the position at which the
         * symbol subsequence was found.
         */
        public weightDeltasForRelativeSymbolSequenceIndices: NumericDictionary<number>;

        /**
         * Populates fields from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( Utilities.exists( jsonConfiguration.symbolSubsequence ) ) {
                this.symbolSubsequence = jsonConfiguration.symbolSubsequence;
            }

            if ( Utilities.exists( jsonConfiguration.weightDeltasForRelativeSymbolSequenceIndices ) ) {
                this.weightDeltasForRelativeSymbolSequenceIndices = jsonConfiguration.weightDeltasForRelativeSymbolSequenceIndices;
            }
        }
    }
}