namespace Zen.CasinoSystemAdapter.WinHistory {

    /**
     * Configuration for the text to be shown by the WinHistoryDisplay.
     */
    export class WinHistoryTextConfig extends BaseConfig {

        /**
         * The fields required in this config.
         */
        private _requiredFields: string[] = ["stringId", "dataManagerId", "dataManagerParam"];

        /**
         * The fields optional in this config.
         */
        private _optionalFields: string[] = ["doCurrencyParsing"];

        /**
         * ID for the localized string to display.
         */
        public stringId: string;

        /**
         * ID of the data manager value to display.
         */
        public dataManagerId: string;

        /**
         * The parameter to pass to the data manager to specify the value.
         */
        public dataManagerParam: number;

        /**
         * Whether or not to do currency parsing on the returned data manager value.
         * DEFAULT: false
         */
        public doCurrencyParsing: boolean = false;

        /**
         * Constructs an instance of this config.
         * @param jsonConfiguration The JSON configuration to populate this object from.
         */
        public constructor( jsonConfiguration: any ) {
            super();
            this.populateFromJson( jsonConfiguration );
        }

        /**
         * Populates this config's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );
        }
    }
}