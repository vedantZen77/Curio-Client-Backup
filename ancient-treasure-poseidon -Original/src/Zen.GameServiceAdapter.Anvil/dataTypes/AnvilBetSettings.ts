module Zen.GameServiceAdapter {

    /**
     * Collection of bet settings parsed from an ASF packet
     */
    export class AnvilBetSettings extends ASFBetSettings {

        /**
         * Parses the bet settings.
         * @param config        The ASF configuration.
         * @param packetData    The raw packet data.
         */
        public parse( config: ASFConfiguration, packetData: any, priorSettings?: AnvilBetSettings ): void {
            super.parse( config, packetData, priorSettings );

            /*
            // Don't know if we need this yet.
            if ( Utilities.exists( packetData.attributes.ValueOfCoinsInCents ) ) {
                this.bet.coinSize = parseInt( packetData.attributes.ValueOfCoinsInCents, 10 );
            }
            if ( Utilities.exists( packetData.attributes.NumCoinsPerPayline ) ) {
                this.bet.numCoins = parseInt( packetData.attributes.NumCoinsPerPayline, 10 );
            }

            this.buildBetArray( config );
            */
        }
    }
}