module Zen {
    /**
     * Collection of message IDs used by service providers and the server manager
     */
    export enum ServerMessage {

        /**
         * Packet response received.
         */
        RECEIVED_RESPONSE = "ServerManager:ReceivedPacketResponse",

        /**
         * Server has been initialized and is now active.
         */
        ACTIVATED = "ServerManager:ServiceActivated",

        /**
         * Activate the service.
         */
        SERVICE_ACTIVATE = "ServerManager:ActivateService",

        /**
         * Indicates that the service is ready.
         */
        SERVICE_READY = "ServerManager:ServiceReady",
    }
}