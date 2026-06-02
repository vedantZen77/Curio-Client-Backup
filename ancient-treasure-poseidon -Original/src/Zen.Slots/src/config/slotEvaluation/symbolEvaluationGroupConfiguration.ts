module Zen.Slots {

    /**
     * Container for reel configuration data
     * 
     * Used by ReelBet, anticipation, etc.
     */
    export class SymbolEvaluationGroupConfiguration {

        /**
         * The reel group's unique ID
         */
        public id: string;

        /**
         * Array of symbol IDs of wild symbols
         */
        public wildSymbols: string[] = [];

        /**
         * The payline definitions
         */
        public paylines: number[][];

        /**
         * The group definitions
         */
        public symbolGroups: SymbolGroup[] = [];

        /**
         * The group definitions, mapped by ID
         */
        public symbolGroupMap: Dictionary<SymbolGroup> = {};

        /**
         * The symbols
         */
        public symbols: string[];

        /**
         * Populates this container's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            this.wildSymbols = jsonConfiguration.wildSymbols;
            this.paylines = jsonConfiguration.paylines;
            this.symbols = jsonConfiguration.symbols;

            if ( Utilities.exists( jsonConfiguration.symbolGroupKey ) ) {
                let allSymbolGroups = Zen.DataManager.getValue<Dictionary<SymbolGroup[]>>( Zen.Slots.SymbolsData.SYMBOL_GROUPS );
                let symbolGroups = allSymbolGroups[jsonConfiguration.symbolGroupKey];
                for ( let group of symbolGroups ) {
                    this.symbolGroups.push( group );
                    this.symbolGroupMap[group.name] = group;
                }
            }
        }
    }
}