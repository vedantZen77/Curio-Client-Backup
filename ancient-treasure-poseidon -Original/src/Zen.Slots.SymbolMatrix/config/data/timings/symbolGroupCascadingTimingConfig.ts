/// <reference path="../../../enums/symbolMatrixTimingConfigTypes.ts" />

module Zen.Slots {

    /**
     * Represents the timing configuration for a phase of a cascading symbol matrix, where the delay
     * between each symbol group is consistent.
     */
    export class SymbolGroupCascadingTimingConfig extends BaseCascadingTimingConfig {

        /** The symbol group key. */
        public symbolGroupKey: string;

        /**
         * Indicates whether delays caused by empty symbol groups should be removed.
         * Example: If the symbolGroupDelay is 1 second, and only symbols from groups 1, 3, and 9 are animating,
         * then with ignoreGapsBetweenSymbolGroups set to false, the delays would be 1, 3, and 9 seconds, respectively.  With
         * ignoreGapsBetweenSymbolGroups set to true, the delays would be 0, 1, and 2 seconds, respectively. Default: false.
         */
        public ignoreGapsBetweenSymbolGroups: boolean = false;

        /**
         * Indicates whether delays caused by omitted symbols within a symbol group should be removed.
         * Example: If the delayWithinSymbolGroup is 0.1 seconds, and two symbols in the same symbol group are animating,
         * and they are at indices 0 and 2 within their symbol group (the symbol at index 1 is not animating),
         * then with ignoreGapsWithinSymbolGroup set to false, the delay between them would be 0.2 seconds.  With
         * ignoreGapsWithinSymbolGroup set to true, the delay would be 0.1 seconds. Default: false.
         */
        public ignoreGapsWithinSymbolGroup: boolean = false;

        /**
         * Indicates whether the delay from one symbol group to the next should be calculated from the first symbol of the
         * previous group or the last symbol of the previous group. If applyDelayFromLastSymbolOfPreviousGroup is false,
         * then the delay is calculated relative to the first symbol of the previous group. If true, the delay is calculated
         * relative to the last symbol of the previous group. Default: false
         */
        public applyDelayFromLastSymbolOfPreviousGroup: boolean = false;

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixTimingConfigTypes.CASCADING_SYMBOL_GROUP;
        }

        /**
         * Populates this configuration from the provided JSON object.
         * @param jsonConfiguration The JSON object to populate this configuration from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.symbolGroupKey ) ) {
                this.symbolGroupKey = jsonConfiguration.symbolGroupKey;
            } else {
                throw new MissingConfigFieldError( this, "SymbolGroupCascadingTimingConfig", "symbolGroupKey" );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.ignoreGapsBetweenSymbolGroups ) ) {
                this.ignoreGapsBetweenSymbolGroups = Boolean( jsonConfiguration.ignoreGapsBetweenSymbolGroups );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.ignoreGapsWithinSymbolGroup ) ) {
                this.ignoreGapsWithinSymbolGroup = Boolean( jsonConfiguration.ignoreGapsWithinSymbolGroup );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.applyDelayFromLastSymbolOfPreviousGroup ) ) {
                this.applyDelayFromLastSymbolOfPreviousGroup = Boolean( jsonConfiguration.applyDelayFromLastSymbolOfPreviousGroup );
            }
        }
    }

    // Auto-register this factory product.
    Zen.Factory.register( SymbolGroupCascadingTimingConfig, SymbolMatrixTimingConfigTypes.CASCADING_SYMBOL_GROUP );
}