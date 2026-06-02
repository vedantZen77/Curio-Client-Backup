/// <reference path="baseCurrencyConverter.ts" />

module Zen {

    // TODO: This is a prime candidate for unit testing... - DF

    /**
     * This is the default currency converter, in cases where the conversion is not done by an external converter (such as V)
     */
    export class DefaultCurrencyConverter extends BaseCurrencyConverter {

        private readonly _coinsFormat: string;
        private readonly _creditsFormat: string;

        /**
         * The ISO Code for the active currency
         */
        public readonly isoCode: string;

        /**
         * The currency converter constructor
         * @param coinsFormat The format string for coins
         * @param creditsFormat The format string for credits
         */
        public constructor( isoCode: string, coinsFormat: string, creditsFormat: string ) {
            super();

            this.isoCode = isoCode;
            this._coinsFormat = coinsFormat;
            this._creditsFormat = creditsFormat;
        }

        /**
         * Formats the number of coins provided in to a string.
         * @param value The number of coins
         * @returns A string representation of the number of coins
         */
        public formatCoins( value: number ): string {
            return this.formatValue( Math.floor( value ), this._coinsFormat );
        }

        /**
         * Formats the number of credits provided in to a string.
         * @param value The value in CREDITS
         * @param withSymbols Add currency symbols
         * @returns A string representation of the number of credits
         */
        public formatCurrency( value: number, withSymbols: boolean ): string {
            return this.formatValue( Math.floor( value ) / 100.0, this._creditsFormat, withSymbols );
        }

        /**
         * This algorithm is actually taken from Derivco... Should theoretically be the same method used by V and Titan.
         * It is compatible with both coin and credit formats.
         * @param value The value to be converted
         * @param format The format to use in the conversion
         */
        private formatValue( value: number, format: string, withSymbols: boolean = false ): string {
            let matchArray = format.match( /#(.*)#/g );
            let valueFormatString = ( format.match( /#(.*)#/g ) || [] )[0];
            let formatInfo = valueFormatString.match( /^(#?)([ ,.]?)(#{3})([,.]#{2})?$/ );
            if ( !formatInfo ) {
                return String( value );
            }

            let thousandsSeparator = formatInfo[2];
            let centsSeparator = !!formatInfo[4] ? formatInfo[4][0] : "";

            // Algorithm makes the assumption that the value is a whole number, so it has to be multiplied by 100 in all cases.
            let stringAmount = Math.abs( Math.round( value * 100 ) ).toString();

            // Get the cents display value
            let centsDisplay = !!centsSeparator ? ( centsSeparator + ( "0" + stringAmount ).slice( -2 ) ) : "";

            // Get the thousands display value
            let thousandsAmount = ( stringAmount.length > 2 ) ? stringAmount.slice( 0, stringAmount.length - 2 ) : "0";
            let thousandsLeft = thousandsAmount.slice( 0, thousandsAmount.length % 3 );
            let thousandsRight = thousandsAmount.slice( -( thousandsAmount.length - thousandsLeft.length ) );
            let thousandsDisplay = ( !!thousandsLeft ? [thousandsLeft] : [] )
                .concat( thousandsRight.match( /(.{3})/g ) || [] )
                .join( thousandsSeparator );

            // Replace the value format string with the display value
            format = format.replace( /#(.*)#/g, thousandsDisplay + centsDisplay ).replace( /(\d)/, value < 0 ? "-$1" : "$1" );

            if ( !withSymbols ) {
                // Remove all non digits, periods, commas, and spaces
                format = format.replace( /[^0-9,\.\'\ ]/g, "" ).trim();
            }

            return format;
        }
    }
}