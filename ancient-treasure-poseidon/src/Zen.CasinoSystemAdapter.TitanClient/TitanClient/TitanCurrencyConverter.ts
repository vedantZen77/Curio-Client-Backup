/// <reference path="TitanCommon.ts" />

module Zen.CasinoSystemAdapter {

    /**
     * Interface to map colloquial currency definitions in the database to their actual symbols
     * 
     * Not exported; local to this file
     */
    interface ICurrencyMapping {
        /**
         * The original characters, as returned by the Titan API
         */
        originalSymbol: string;

        /**
         * The actual characters to display in the console
         */
        finalSymbol: string;
    }

    /**
     * Interface in to V's currency conversion API
     */
    export class TitanCurrencyConverter extends BaseCurrencyConverter {

        private static readonly CURRENCY_MAPPINGS: Dictionary<ICurrencyMapping> = {
            "RUB": {
                originalSymbol: "р.", // This is a UNICODE "p".
                finalSymbol: "₽"
            }
        };

        private _playerApi: any;
        private _client: TitanClient;
        private _activeMapping: ICurrencyMapping;

        /**
         * Create a new instance of the currency converter
         * @param client The parent V Client (for V integration)
         */
        public constructor( client: TitanClient ) {
            super();

            this._client = client;
            this._playerApi = client.gameApi.player;

            const isoCode = this._playerApi.currencyIsoCode();
            this._activeMapping = TitanCurrencyConverter.CURRENCY_MAPPINGS[isoCode];
        }

        /**
         * The ISO Code for the active currency
         */
        public get isoCode(): string {
            return this._client.getClientOption<string>( CasinoAdapterOptions.CURRENCY_ISO_CODE );
        }

        /**
         * Properly format inputed coins value into a string.
         * @param value The numerical coin value, in cents.
         * @return The properly formated string representing the inputed coin amount.
         */
        public formatCoins( value: number ): string {
            let str: string = String( Math.floor( value ) );
            let resultStr: string = "";
            while ( str.length > 0 ) {
                if ( resultStr.length > 0 ) {
                    resultStr = " " + resultStr;
                }

                if ( str.length <= 3 ) {
                    resultStr = str + resultStr;
                    break;
                }

                resultStr = str.substr( str.length - 3 ) + resultStr;
                str = str.substr( 0, str.length - 3 );
            }
            return resultStr;
        }

        /**
         * Properly format inputed coins value into a string.
         * @param value The numerical credit value, in cents.
         * @param withSymbols Add currency symbols
         * @return The properly formated string representing the inputed coin amount.
         */
        public formatCurrency( value: number, withSymbols: boolean ): string {

            let strFormatted: string;

            const numericValue = Math.floor( Number( value ) );
            if ( isNaN( value ) ) {
                zenDiagnostics.warn( "TitanCurrencyConverter.formatCurrency: Invalid value", value );
                strFormatted = String( value );
            } else {
                if ( withSymbols && this.isCurrencySupported ) {
                    strFormatted = this._playerApi.formatCurrency( numericValue );

                    if ( this._activeMapping !== undefined ) {
                        strFormatted = strFormatted.replace( this._activeMapping.originalSymbol, this._activeMapping.finalSymbol );
                    }
                } else {
                    strFormatted = this._playerApi.formatCurrencyWithoutSymbol( numericValue );
                }
            }

            return strFormatted;
        }
    }
}