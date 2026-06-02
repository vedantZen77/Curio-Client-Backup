namespace Zen.CasinoSystemAdapter.WinHistory {

    /**
     * Configuration for the text to be shown by the WinHotnessDisplayBehavior.
     */
    export class WinHotnessTextConfig extends BaseConfig {

        /**
         * The fields required in this config.
         */
        private _requiredFields: string[] = ["textName", "dataManagerParam"];

        /**
         * The fields optional in this config.
         */
        private _optionalFields: string[] = ["onDisplayMessages", "onHideMessages"];

        /**
         * Name for the text entity to show.
         */
        public textName: string;

        /**
         * The parameter to pass to the data manager to specify the hotness value.
         */
        public dataManagerParam: number;

        /**
         * Message packages to send when this text is displayed.
         */
        public onDisplayMessages: IMessagePackage[];

        /**
         * Message packages to send when this text is hidden.
         */
        public onHideMessages: IMessagePackage[];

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

            this.onDisplayMessages = MessagePackage.fromJsonArray( this.onDisplayMessages );
            this.onHideMessages = MessagePackage.fromJsonArray( this.onHideMessages );
        }
    }
}