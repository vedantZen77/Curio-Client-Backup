/// <reference path="../dataTypes/objectCollection.ts" />

module Zen {

    /**
     * Helps manage string resources across multiple languages.
     */
    export class LocalizationManager {

        /**
         * The default language code, which represents English
         */
        public static readonly DEFAULT_LANGUAGE: string = "en";

        /**
         * Stores the active language code.
         */
        public static languageCode: string = LocalizationManager.DEFAULT_LANGUAGE;

        private static _strings: Dictionary<string> = {};

        private static _properties: Dictionary<Dictionary<string>> = {};

        /**
         * Constructor marked as private in order to adhere to the singleton pattern.
         */
        private constructor() {
        }

        /**
         * Reads the game's localized resources
         * These files must already be downloaded through the asset manager.
         */
        public static initialize(): void {
            let jsonData: any;

            jsonData = AssetManager.getAssetData( CoreAsset.GLOBAL_STRINGS );
            if ( jsonData ) {
                LocalizationManager.loadValues( jsonData );
            }

            jsonData = AssetManager.getAssetData( CoreAsset.GAME_STRINGS );
            if ( jsonData ) {
                LocalizationManager.loadValues( jsonData );
            }
        }

        /**
         * Parses, processes, assembles and returns a localized string based on the provided string
         * @param text {string} - The string to process into a localized form
         */
        public static localizeString( text: string ): string {

            // Check if string contains multiple stringIds and/or currencies
            if ( text.indexOf( "${" ) > -1 ) {
                let match: RegExpExecArray;

                // Handle multiple string ids
                let regex = new RegExp( /\$\{(\w+)\}/ );
                match = regex.exec( text );
                while ( match !== null ) {
                    text = text.replace( match[0], LocalizationManager.getString( match[1] ) );
                    match = regex.exec( text );
                }

                // Handle currencies
                regex = new RegExp( /\$\{CURRENCY:(.+)\}/ );
                match = regex.exec( text );
                while ( match !== null ) {
                    text = text.replace( match[0], CurrencyManager.formatCurrency( parseInt( match[1], 10 ) ) );
                    match = regex.exec( text );
                }
            } else {

                // Set the localized string
                text = LocalizationManager.getString( text, text, true );
            }

            return text;
        }

        /**
         * Gets the translated string resource.
         * @param key The string resource identifier.
         * @param defaultValue The default value to return in the event that the string resource is not found.
         * @param suppressWarning Do not log 'string resource not found' errors.
         * @returns The translated string for the specified key. If key is not in the dictionary, returns the key itself (to make it obvious that it's missing).
         */
        public static getString( key: string, defaultValue?: string, suppressWarning?: boolean ): string {
            if ( LocalizationManager._strings[key] === undefined ) {
                if ( defaultValue !== undefined ) {
                    return defaultValue;
                }

                if ( suppressWarning !== true ) {
                    zenDiagnostics.warn( "LocalizationManager::getString() - key not found: " + key );
                }
                return key;
            }
            return LocalizationManager._strings[key];
        }

        /**
         * Gets the localized game properties.
         * @param key The property identifier.
         * @returns An object mapping of the localized game properties for the specified key.
         */
        public static getProperties( key: string ): Dictionary<string> {
            return LocalizationManager._properties[key];
        }

        private static loadValues( data: any ): void {
            if ( LocalizationManager.languageCode !== data.languageCode ) {
                throw new Error( "Merging strings from differing languages (source file is " + String( data.languageCode ) + ")" );
            }

            if ( data.strings !== undefined ) {
                for ( let key of Object.keys( data.strings ) ) {
                    LocalizationManager._strings[key] = data.strings[key];
                }
            }
            if ( data.properties !== undefined ) {
                for ( let key of Object.keys( data.properties ) ) {
                    LocalizationManager._properties[key] = data.properties[key];
                }
            }
        }
    }
}
