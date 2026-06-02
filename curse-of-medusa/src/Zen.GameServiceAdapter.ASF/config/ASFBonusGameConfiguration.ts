module Zen.GameServiceAdapter {

    /**
     * Collection of configuration options for bonus games, as defined by ASF
     */
    export class ASFBonusGameConfiguration {

        /**
         * The bonus pick ID
         */
        public id: string;

        /**
         * The bonus pick name
         */
        public name: string;

        /**
         * Collection of meta data for each bonus pick. This is passed through
         * from the service config and used by the game client; the ASF client knows
         * nothing about what this content means
         */
        public picks: Dictionary<any>;
        /**
         * Populate this container with a configuration provided as a JSON object
         * @param id the unique ID of bonus games, which is what ASF uses to reference it internally
         * @param json The JSON configuration
         */
        public configureFromJSON( id: string, json: any ): void {
            this.id = String( id );

            if ( Utilities.exists( json.name ) ) {
                this.name = String( json.name );
            } else {
                this.name = this.id;
            }

            if ( Utilities.exists( json.picks ) ) {
                this.picks = json.picks;
            }
        }
    }
}