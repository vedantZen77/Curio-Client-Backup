module Zen.GameServiceAdapter {

    /**
     * A collection of wager token information
     */
    export class ASFWagerTokenManager {

        /**
         * The bet size
         */
        public betSize: number;

        /**
         * Collection of token IDs
         */
        public idCollection: Dictionary<string>;

        /**
         * Parse the wager token manager data
         * @param packetData The token manager data from the packet
         */
        public parse( packetData: any ): void {
            this.betSize = Number( packetData.attributes.value );

            this.idCollection = {};
            if ( Utilities.exists( packetData.TokenManagers ) ) {
                for ( let key of Object.keys( packetData.TokenManagers ) ) {
                    if ( key === "#text" ) {
                        continue;
                    }

                    this.idCollection[key] = packetData.TokenManagers[key].attributes.ids;
                }
            }
        }
    }
}
