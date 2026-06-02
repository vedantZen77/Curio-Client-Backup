module Zen.Slots {

    /**
     * Represents the configuration of a config tier used in RandomResultSymbolReplacementBehaviorConfig.
     * The threshold for each tier config is based on `numSourceSymbols`.  For example, if three tiers
     * are configured, which have values of 4, 7, and 10 for `numSourceSymbols`, and the number of source
     * symbols for the current spin is 8, the tier configs with `numSourceSymbols` of 4 and 7 would be
     * merged together (with specified properties in the tier with `numSourceSymbols` set to 7 overwriting
     * specified properties in the tier with `numSourceSymbols` set to 4).
     */
    export interface IRandomResultSymbolReplacementTierConfig {

        /**
         * The number of source symbols (eligible for replacements) in the vis area required to activate this tier config
         */
        numSourceSymbols: number;

        /**
         * The minimum portion (0 to 1) of the number of source symbols to perform replacements on
         */
        minPortionOfSymbolsToReplace: number;

        /**
         * The maximum portion (0 to 1) of the number of source symbols to perform replacements on
         */
        maxPortionOfSymbolsToReplace: number;

        /**
         * The minimum number of passes to make when performing symbol replacements
         */
        minPasses: number;

        /**
         * The maximum number of passes to make when performing symbol replacements
         */
        maxPasses: number;

        /**
         * The maximum difference in the number of symbol replacements made between two different passes
         * For example, when replacing 7 symbols in 2 passes, a max difference of 1 (or 2) would only allow
         *     Pass 1: 3  |  Pass 2: 4
         *     Pass 1: 4  |  Pass 2: 3
         * 
         * A max difference of 3 would allow
         *     Pass 1: 3  |  Pass 2: 4
         *     Pass 1: 4  |  Pass 2: 3
         *     Pass 1: 2  |  Pass 2: 5
         *     Pass 1: 5  |  Pass 2: 2
         */
        maxDifferenceInReplacementsPerPass: number;

        /**
         * The minimum number of symbols to replace each pass
         */
        minReplacementsPerPass: number;
    }

    /**
     * Represents the configuration for an instance of the RandomResultSymbolReplacementBehavior class.
     */
    export class RandomResultSymbolReplacementBehaviorConfig extends BaseBehaviorConfig {

        private _requiredFields: string[] = [
            "symbolMatrixName",
            "messagesToDetermineReplacements",
            "symbolReplacements",
            "tiers"
        ];

        private _optionalFields: string[] = [
            "isHorizontal"
        ];

        /**
         * The name of the symbol matrix
         */
        public symbolMatrixName: string;

        /**
         * A list of messages that trigger the RandomResultSymbolReplacementBehavior to make
         * a determination of which symbols to replace.
         */
        public messagesToDetermineReplacements: string[];

        /**
         * A dictionary of eligible symbol replacements.  Each key is a symbol name that can be replaced,
         * and its corresponding value is an array of symbol names to randomly choose from.
         */
        public symbolReplacements: Dictionary<string[]>;

        /**
         * An array of tier configs.
         */
        public tiers: IRandomResultSymbolReplacementTierConfig[];

        /**
         * Whether the symbol matrix is laid out horizontally
         */
        public isHorizontal = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );

            // TODO: Verify that the configuration is valid and doesn't have conflicting constraints.
            // For example, if a tier requires only 5 symbols, and allows up to 3 passes, but also requires
            // 2 symbols per pass, this contradiction should be detected at parse time and an error should
            // be thrown.
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( RandomResultSymbolReplacementBehaviorConfig, RandomResultSymbolReplacementBehavior, "randomResultSymbolReplacement" ) );
}