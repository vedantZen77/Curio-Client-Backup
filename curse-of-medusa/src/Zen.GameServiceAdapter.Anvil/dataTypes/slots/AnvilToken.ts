/// <reference path="../../enums/AnvilTokenType.ts" />

module Zen.GameServiceAdapter {

    /**
     * A single token
     */
    export class AnvilToken {

        /**
         * The type of token
         */
        public tokenType: AnvilTokenType;

        /**
         * The unique name of the token
         */
        public name: string;

        /**
         * The value of the token
         */
        public value: string;

        /**
         * Parse the token data
         * @param packetData The token data from the packet
         * @param tokenType The type of token
         */
        public parse( packetData: any, tokenType: AnvilTokenType ): void {
            this.tokenType = tokenType;

            this.name = String( packetData.attributes.name );

            if ( Utilities.exists( packetData.attributes.value ) ) {
                this.value = String( packetData.attributes.value );
            }
        }
    }
}
