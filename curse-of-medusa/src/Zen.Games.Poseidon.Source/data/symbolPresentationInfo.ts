module Game {

    /**
     * Container of symbols for win presentation. Used for z-order sorting.
     */
    export class SymbolPresentationInfo {

        /**
         * The pointer to the symbol on the win presentation symbol layer
         */
        public symbol: Zen.Slots.IDisplaySymbol;

        /**
         * The index of the symbol in the symbol matrix
         */
        public index: number;

        /**
         * TRUE if the symbol is part of a win sequence
         */
        public isWinningSymbol: boolean;

        /**
         * The class constructor
         * @param symbol The pointer to the symbol on the win presentation symbol layer
         * @param index The indxe of the symbol in the symbol matrix
         */
        public constructor( symbol: Zen.Slots.IDisplaySymbol, index: number ) {
            this.symbol = symbol;
            this.index = index;
            this.isWinningSymbol = false;
        }
    }
}