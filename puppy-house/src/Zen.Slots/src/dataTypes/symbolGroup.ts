module Zen.Slots {

    /**
     * A data structure which represents a single symbol group. A symbol group is a collection
     * of symbol indices, as well as an index associated with the group.
     */
    export class SymbolGroup {

        /**
         * The name of this group.
         */
        public name: string;

        /**
         * The index of this group. The group index can be used as a dimensional identifier, for example
         * a row or a column.
         */
        public groupIndex: number;

        /** 
         * The symbol indices belonging to  this group. 
         */
        public symbolIndices: number[] = [];

        /**
         * Populates this configuration from the provided JSON.
         * @param jsonConfiguration The JSON to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( Zen.Utilities.exists( jsonConfiguration.name ) ) {
                this.name = jsonConfiguration.name;
            } else {
                throw new Error( "SymbolGroupConfig requires field 'name' to be defined." );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.groupIndex ) ) {
                this.groupIndex = jsonConfiguration.groupIndex as number;
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "groupIndex" );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.symbolIndices ) ) {
                this.symbolIndices = jsonConfiguration.symbolIndices as number[];
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "symbolIndices" );
            }

        }

        /**
         * Creates a new instance of a SymbolGroup with the specified symbol indices and group index
         * @param symbolIndices The symbol indices
         * @param groupIndex (Optional) the group index
         * @returns The new SymbolGroup instance
         */
        public static createSymbolGroup( symbolIndices: number[], groupIndex?: number ): SymbolGroup {
            let symbolGroup = new SymbolGroup();
            symbolGroup.groupIndex = groupIndex;
            symbolGroup.symbolIndices = symbolIndices;
            return symbolGroup;
        }
    }
}