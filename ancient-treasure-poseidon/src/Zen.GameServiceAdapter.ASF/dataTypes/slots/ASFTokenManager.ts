module Zen.GameServiceAdapter {

    /**
     * A single token manager
     */
    export class ASFTokenManager {

        /**
         * The unique name of the token manager
         */
        public name: string;

        /**
         * The number of tokens to collect
         */
        public numTokensToCollect: number[];

        /**
         * The array of token IDs awarded
         */
        public tokenIDsAwarded: number[];

        /**
         * The token manager's multiplier
         */
        public multiplier: number;

        /**
         * Parse the token manager data
         * @param packetData The token manager data from the packet
         */
        public parse( packetData: any ): void {
            this.name = String( packetData.attributes.name );

            if ( packetData.attributes.numTokensToCollect !== "" ) {
                this.numTokensToCollect = StringUtilities.numberArray( packetData.attributes.numTokensToCollect, true );
            }

            if ( packetData.attributes.tokenIDsAwarded !== "" ) {
                this.tokenIDsAwarded = StringUtilities.numberArray( packetData.attributes.tokenIDsAwarded, true );
            }

            this.multiplier = parseFloat( packetData.attributes.multiplier );
        }
    }
}
