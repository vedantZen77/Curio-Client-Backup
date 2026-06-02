/// <reference path="../../src/server/packetRequestParcel.ts" />
/// <reference path="IGameService.ts" />

module Zen {

    /**
     * Interface for any and all packet handlers registered in the Server Manager
     */
    export interface IPacketHandler {

        /**
         * The unique name of the packet handler
         */
        readonly name: string;

        /**
         * The type of the service client that is associated with this handler (ASF, QuantumSlot, QuantumWheel, etc.)
         * For Quantum, this drills down the specific QuantumBaseClient's that can be created, not just the fact that it is "Quantum"
         */
        readonly serviceType: string;

        /**
         * Generate a packet request specific to the integration
         * @param service The game service making the call
         * @param parcel The packet request parcel
         * @returns the raw packet request appropriate for the integration
         */
        generateRequest( service: IGameService, parcel: PacketRequestParcel ): any;

        /**
         * Parse a raw packet response
         * @param service The game service making the call
         * @param parcel The packet request parcel
         */
        processResponse( service: IGameService, parcel: PacketRequestParcel ): void;
    }
}