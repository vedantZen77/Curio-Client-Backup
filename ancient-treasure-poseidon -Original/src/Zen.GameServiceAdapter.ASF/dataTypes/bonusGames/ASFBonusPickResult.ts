/// <reference path="../../enums/ASFBonusState.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for an individual pick result in a bonus game
     */
    export class ASFBonusPickResult implements Zen.Slots.IBonusPickResult {

        /**
         * The ID of the result
         */
        public id: string;

        /**
         * The raw value of the result
         */
        public rawValue: number;

        /**
         * The value of the result
         */
        public value: number;

        /**
         * The credit value of the result
         */
        public credits: number;

        /**
         * Metadata related to the pick, as provided by the service configuration
         */
        public metaData?: any;

        /**
         * Parse the packet data
         * @param config The ASF configuration
         * @param packetData The raw packet data
         */
        public parse( config: ASFConfiguration, packetData: any ): void {

            this.id = String( packetData.attributes.id );

            this.rawValue = parseInt( packetData.attributes.rawValue, 10 );
            this.value = parseInt( packetData.attributes.value, 10 );
            this.credits = parseInt( packetData.attributes.credits, 10 );
        }
    }
}