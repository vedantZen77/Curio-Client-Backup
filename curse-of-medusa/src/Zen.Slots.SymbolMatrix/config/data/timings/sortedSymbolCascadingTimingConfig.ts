/// <reference path="../../../enums/symbolMatrixTimingConfigTypes.ts" />

module Zen.Slots {

    /**
     * Represents the timing configuration for a phase of a cascading symbol matrix, where the symbols
     * are sorted, and then a delay is configured between each.
     */
    export class SortedSymbolCascadingTimingConfig extends BaseCascadingTimingConfig {

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixTimingConfigTypes.CASCADING_SORTED_SYMBOL;
        }

        /**
         * The sorting order for the symbols.
         * This should always contain 3 strings, which always include "+x" or "-x", "+y" or "-y", and "+z" or "-z",
         * in any order.
         */
        public sortOrder: string[];

        /**
         * Populates this configuration from the provided JSON object.
         * @param jsonConfiguration The JSON object to populate this configuration from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.sortOrder = jsonConfiguration.sortOrder;

            /* DEBUG_START */
            this.validateCondition( Utilities.exists( this.sortOrder ), `Must define "sortOrder"` );
            this.validateCondition( this.sortOrder.length === 3, `"sortOrder" must define 3 strings` );

            let xDefined = false;
            let yDefined = false;
            let zDefined = false;
            for ( let str of this.sortOrder ) {
                this.validateCondition( str.length === 2, `Each string in "sortOrder" must be of length 2` );
                this.validateCondition( str[0] === "+" || str[0] === "-", `Each string in "sortOrder"` +
                    ` must start with "+" or "-"` );
                this.validateCondition( str[1] === "x" || str[1] === "y" || str[1] === "z", `Each string in "sortOrder"` +
                    ` must end with "x" or "y" or "z"` );

                if ( str[1] === "x" ) {
                    xDefined = true;
                } else if ( str[1] === "y" ) {
                    yDefined = true;
                } else if ( str[1] === "z" ) {
                    zDefined = true;
                } else {
                    this.validateCondition( false, `Each string in "sortOrder"` +
                        ` must end with "x" or "y" or "z"` );
                }
            }

            this.validateCondition( xDefined && yDefined && zDefined, `Strings in "sortOrder"` +
                " must include x, y, and z exactly once each" );
            /* DEBUG_END */
        }

        private validateCondition( condition: boolean, message: string ) {
            if ( !condition ) {
                throw new Error( "sortedSymbolCascadingTimingConfig: " + message );
            }
        }
    }

    // Auto-register this factory product.
    Zen.Factory.register( SortedSymbolCascadingTimingConfig, SymbolMatrixTimingConfigTypes.CASCADING_SORTED_SYMBOL );
}