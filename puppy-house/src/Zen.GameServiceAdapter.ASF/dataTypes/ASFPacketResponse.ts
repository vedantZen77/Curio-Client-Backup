/// <reference path="../interface/IASFDataContainer.ts" />
/// <reference path="../enums/ASFCollections.ts" />
/// <reference path="../enums/ASFVerb.ts" />

module Zen.GameServiceAdapter {

    /**
     * Contains for the raw packet response, as well as some packet-level information
     */
    export class ASFPacketResponse implements IASFDataContainer {

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.PACKET_RESPONSE;

        /**
         * The verb of the packet request/response
         */
        public verb: ASFVerb;

        /**
         * The raw packet response
         */
        public packetResponse: any;

        /**
         * Parses the packet data
         * @param config the ASF configuration
         * @param packetData The packet data
         */
        public parse( config: ASFConfiguration, packetResponse: any ): void {

            this.packetResponse = packetResponse;

            this.verb = ( String( this.packetResponse.Id.attributes.verb ) as ASFVerb );
        }

        /**
         * Returns TRUE if the packet is a refresh packet
         */
        public get isRefreshPacket(): boolean {
            return ( this.verb === ASFVerb.REFRESH );
        }
    }
}
