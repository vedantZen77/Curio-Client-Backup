module Game {
    /**
     * Utility class to sort symbols in the win presentation layer
     */
    export class SymbolSorter {

        private constructor() {
        }

        /**
         * Method to sort symbols in the vis area.
         *
         * If symbol "a" has to be IN FRONT, this should return a POSITIVE value.
         * If symbol "b" has to be IN FRONT, this should return a NEGATIVE value.
         * @param a The first symbol
         * @param b The second symbol
         */
        public static sort( a: Zen.Slots.IDisplaySymbol, b: Zen.Slots.IDisplaySymbol ): number {

            // Always-on-top symbols (e.g. Wild) render in front of everything so their text stays visible
            const aAlwaysOnTop = Zen.ArrayUtilities.contains( GameDataContainer.ALWAYS_ON_TOP_SYMBOL_NAMES, a.symbolName );
            const bAlwaysOnTop = Zen.ArrayUtilities.contains( GameDataContainer.ALWAYS_ON_TOP_SYMBOL_NAMES, b.symbolName );
            if ( aAlwaysOnTop !== bAlwaysOnTop ) {
                return ( aAlwaysOnTop ? 1 : -1 );
            }

            // If exactly one symbol is a feature symbol, sort the feature symbol in front
            const aIsFeature = Zen.ArrayUtilities.contains( GameDataContainer.FEATURE_SYMBOL_NAMES, a.symbolName );
            const bIsFeature = Zen.ArrayUtilities.contains( GameDataContainer.FEATURE_SYMBOL_NAMES, b.symbolName );
            if ( aIsFeature !== bIsFeature ) {
                return ( aIsFeature ? 1 : -1 );
            }

            // If the symbols are in different columns, sort the symbol to the right in front
            const aPos = a.transform.position;
            const bPos = b.transform.position;
            if ( aPos.x !== bPos.x ) {
                return aPos.x - bPos.x;
            }

            // Sort the symbol on the bottom in front
            return aPos.y - bPos.y;
        }
    }
}