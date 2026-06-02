module Zen {

    /**
     * Interface for currency converters
     */
    export abstract class BaseCurrencyConverter {

        private _isCurrencySupported: boolean;

        /**
         * The ISO Code for the active currency
         */
        public abstract get isoCode(): string;

        /**
         * Formats the number of coins provided in to a string.
         * @param value The number of coins
         * @returns A string representation of the number of coins
         */
        public abstract formatCoins( value: number ): string;

        /**
         * Formats the number of credits provided in to a string, using current conversion handler.
         * @param value The number of credits
         * @param withSymbols Add currency symbols
         * @returns A string representation of the number of credits
         */
        public abstract formatCurrency( value: number, withSymbols: boolean ): string;

        /**
         * Checks if the current ISO code is supported
         */
        protected get isCurrencySupported(): boolean {
            if ( this._isCurrencySupported === undefined ) {
                let isoCode = this.isoCode;

                if ( isoCode === undefined ) {
                    this._isCurrencySupported = false;
                } else {
                    this._isCurrencySupported = CurrencyManager.isCurrencySupported( isoCode );
                }
            }
            return this._isCurrencySupported;
        }
    }
}