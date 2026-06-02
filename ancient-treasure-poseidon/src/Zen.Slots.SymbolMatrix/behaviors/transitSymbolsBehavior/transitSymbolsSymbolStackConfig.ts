module Zen.Slots {

    /** Configures how particular symbols should be stacked when transiting */
    export class TransitSymbolsSymbolStackConfig {

        /** The symbol */
        public symbol: string;

        /** The minimum allowed stack size.  This will be enforced if mathematically possible. */
        public minStackSize: number;

        /** The maximum allowed stack size.  This will always be enforced. */
        public maxStackSize: number;

        /**
         * If true, the weight of a sequence starting index will be set to 0 if that starting index
         * produces a situation that would require showing a stack size smaller than minStackSize.
         */
        public avoidStartingPositionsThatViolateStackSizeRange: boolean;

        /**
         * Populates fields from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( Utilities.exists( jsonConfiguration.symbol ) ) {
                this.symbol = jsonConfiguration.symbol;
            }

            if ( Utilities.exists( jsonConfiguration.minStackSize ) ) {
                this.minStackSize = Number( jsonConfiguration.minStackSize );
            }

            if ( Utilities.exists( jsonConfiguration.maxStackSize ) ) {
                this.maxStackSize = Number( jsonConfiguration.maxStackSize );
            }

            if ( Utilities.exists( jsonConfiguration.avoidStartingPositionsThatViolateStackSizeRange ) ) {
                this.avoidStartingPositionsThatViolateStackSizeRange = Boolean( jsonConfiguration.avoidStartingPositionsThatViolateStackSizeRange );
            }
        }
    }
}