namespace Zen.CasinoSystemAdapter.WinHistory {

    /**
     * Configuration for the messages to be sent/received by the win history display object.
     */
    export class WinHistoryMessageConfig extends BaseConfig {

        /**
         * The fields optional in this config.
         */
        private _optionalFields: string[] = ["doStartDisplay", "doStopDisplay", "onTransition", "doTransition", "onClearDisplay"];

        /**
         * The fields which will need to be parsed as packages.
         */
        private _packageFields: string[] = ["onTransition", "onClearDisplay"];

        /**
         * Starts the cycling of the display.
         */
        public doStartDisplay: string[];

        /**
         * Stops the cycling of the display.
         */
        public doStopDisplay: string[];

        /**
         * Sent when the display has transitioned to a new string.
         */
        public onTransition: IMessagePackage[];

        /**
         * (Optional) Message to cause this display to transition.
         * Allows a numeric parcel with the index of the text to transition to.
         */
        public doTransition: string[];

        /**
         * Sent when this display clears because it has no data to show.
         */
        public onClearDisplay: IMessagePackage[];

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

            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );

            // Convert all message types to packages.
            for ( const messageCategory of this._packageFields ) {
                this.convertToPackages( messageCategory );
            }
        }

        /**
         * Converts a collection of configured messages to message package objects.
         * @param messageCategory The category name of messages to convert.
         */
        private convertToPackages( messageCategory: string ) {
            let configObject = ( this as any );
            configObject[messageCategory] = MessagePackage.fromJsonArray( configObject[messageCategory] );
        }
    }
}