/// <reference path="../converters/baseCurrencyConverter.ts" />
/// <reference path="../converters/defaultCurrencyConverter.ts" />

module Zen {

    /**
     * Manages currency conversion.
     */
    export class CurrencyManager {

        private static _converter: BaseCurrencyConverter = new DefaultCurrencyConverter( "USD", "# ###", "$#,###.##" );

        private static _supportedList: string[];
        private static _excludedList: string[];

        /**
         * Creates a new currency manager. This is private so that it adheres to the singleton pattern.
         */
        private constructor() {
        }

        /**
         * The ISO Code for the active currency
         */
        public static get isoCode(): string {
            return CurrencyManager._converter.isoCode;
        }

        /**
         * Formats the number of coins provided in to a string.
         * @param value The number of coins
         * @returns A string representation of the number of coins
         */
        public static formatCoins( value: number ): string {
            return CurrencyManager._converter.formatCoins( value );
        }

        /**
         * Formats the number of credits provided in to a string, using current conversion handler.
         * @param value The number of credits
         * @param withSymbols Add currency symbols
         * @returns A string representation of the number of credits
         */
        public static formatCurrency( value: number, withSymbols: boolean = true ): string {
            return CurrencyManager._converter.formatCurrency( value, withSymbols );
        }

        /**
         * Returns the formatted win string, or empty string for non win values
         * @param value The numerical win value.
         * @param withCurrencySymbols Optional. Whether or not currency symbols should be included in the formatted
         * string. Defaults to true.
         */
        public static formatWinDisplay( value: number, withCurrencySymbols: boolean = true ): string {
            let winText: string;

            if ( value > 0 ) {
                winText = CurrencyManager.formatCurrency( value, withCurrencySymbols );
            } else {
                winText = "";
            }

            return winText;
        }

        /**
         * Returns whether a given currenty ISO code is supported by the converter
         * @param isoCode The ISO code of the currency
         * @returns TRUE if the ISO code is supported
         */
        public static isCurrencySupported( isoCode: string ): boolean {
            if ( CurrencyManager._supportedList && ( CurrencyManager._supportedList.indexOf( isoCode ) < 0 ) ) {
                return false;
            }
            if ( CurrencyManager._excludedList && ( CurrencyManager._excludedList.indexOf( isoCode ) >= 0 ) ) {
                return false;
            }

            return true;
        }

        /**
         * Registers a new currency converter
         * @param converter The currency converter
         */
        public static registerConverter( converter: BaseCurrencyConverter ): void {
            CurrencyManager._converter = converter;
        }

        /**
         * Sets the array of currently supported currencies
         * @param list The list of ISO currency codes
         */
         public static setCurrencyList( list: string[] ): void {
            CurrencyManager._supportedList = list;
        }

        /**
         * Sets the array of currently excluded currencies
         * @param list The list of ISO currency codes
         */
        public static setExclusionList( list: string[] ): void {
            CurrencyManager._excludedList = list;
        }
    }
}