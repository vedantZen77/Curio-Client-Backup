/// <reference path="baseClientService.ts" />
/// <reference path="clientServiceMessages.ts" />

module Zen {

    /**
     * The Client Manager, which just serves to instantiate the client adapter
     */
    export class ClientManager {

        private static _client: BaseClientService;

        /**
         * Creates a new manager instance. Set to private to enforce singleton pattern.
         */
        private constructor() {
        }

        /**
         * Read-only accessor for the current service. If running "localhost", should be undefined
         * @returns The current service being used
         */
        public static get client(): BaseClientService {
            return this._client;
        }

        /**
         * Register a new service
         * @param service The service to be used
         */
        public static registerClient( client: BaseClientService ): void {
            if ( ( ClientManager._client !== undefined ) && ( client !== undefined ) ) {
                throw new Error( "Service has already been registered in ClientManager" );
            }

            ClientManager._client = client;
            if ( client !== undefined ) {
                Message.postPriority( ClientServiceMessage.CLIENT_REGISTERED );
            }
        }
    }
}