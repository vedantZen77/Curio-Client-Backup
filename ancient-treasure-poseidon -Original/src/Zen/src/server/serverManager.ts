/// <reference path="baseGameService.ts" />
/// <reference path="../../interfaces/server/IPacketHandler.ts" />
/// <reference path="../singletons/messagePublisher.ts" />
/// <reference path="serverMessages.ts" />

module Zen {

    /**
     * The Server Manager, which handles all packet processing
     */
    export class ServerManager {

        private static _json: any;

        private static _services: Dictionary<BaseGameService> = {};

        private static _activeService: BaseGameService;

        private static _handlers: IPacketHandler[] = [];

        private static _isInitialized: boolean = false;

        /**
         * Creates a new manager instance. Set to private to enforce singleton pattern.
         */
        private constructor() {
        }

        /**
         * Indicates whether the service is ready.
         */
        public static get isServiceReady(): boolean {
            if ( ServerManager._activeService === undefined ) {
                return false;
            }
            return ServerManager._activeService.isReady;
        }

        /**
         * Initializes the server manager by registering for asset load messages, so it can wait for its configuration
         * to be loaded and act accordingly.
         */
        public static initialize(): void {
            if ( this._isInitialized ) {
                throw new Error( "ServerManager.initialize: Server Manager already initialized" );
            }
            this._isInitialized = true;
            Zen.MessagePublisher.subscribe( Zen.ServerMessage.SERVICE_ACTIVATE, ServerManager.onActivateServiceMessage );
        }

        /**
         * Register a new service
         * @param service The service to be used
         */
        public static registerService( service: BaseGameService ): void {
            if ( ServerManager._services[service.name] !== undefined ) {
                throw new Error( "ServerManager.registerService : Service has already been registered in ServerManager - " + service.name );
            }

            ServerManager._services[service.name] = service;
        }

        /**
         * Registers a new packet handler
         * @param handler The packet handler to be added to the list
         */
        public static registerHandler( handler: IPacketHandler ): void {
            if ( ServerManager._handlers.indexOf( handler ) >= 0 ) {
                throw new Error( "ServerManager.registerHandler : Handler has already been registered in ServerManager" );
            }

            ServerManager._handlers.push( handler );
        }

        /**
         * Sends a packet request, first processing it through the appropriate packet handlers
         * @param requestType The request to be sent
         * @param requestData (Optional) The data to send along with the request
         * @returns Should be TRUE if the packet was properly sent
         */
        public static sendRequest( requestType: string, requestData?: any ): boolean {
            let parcel: PacketRequestParcel = new PacketRequestParcel( requestType, requestData );
            return ServerManager.sendRequestParcel( parcel );
        }

        /**
         * Sends a packet request parcel, first processing it through the appropriate packet handlers.
         *
         * This is called directly by processes that require explicitly setting the request data or the callback,
         * such as when rejecting a free game offer
         *
         * @param parcel The request parcel to be sent
         * @returns Should be TRUE if the packet was properly sent
         */
        public static sendRequestParcel( parcel: PacketRequestParcel ): boolean {
            if ( !this._isInitialized ) {
                throw new Error( "ServerManager.sendRequestParcel : Server Manager is not initialized" );
            }

            if ( !Utilities.exists( parcel ) ) {
                throw new Error( "ServerManager.sendRequestParcel : Empty parcel received" );
            }
            if ( !parcel.requestType ) {
                throw new Error( "ServerManager.sendRequestParcel : Parcel has no request type" );
            }

            if ( ( ServerManager._activeService !== undefined ) && ServerManager._activeService.isReady ) {
                let requestGenerated: boolean = false;

                for ( let handler of this._handlers ) {
                    // There should only be one handler that generates an actual request, although many handlers could be registered
                    if ( handler.serviceType === ServerManager._activeService.serviceType ) {
                        const requestData = handler.generateRequest( ServerManager._activeService, parcel );
                        if ( requestData !== undefined ) {
                            parcel.requestData = requestData;
                            requestGenerated = true;
                            break;
                        }
                    }
                }

                if ( requestGenerated ) {
                    Message.post( ClientServiceMessage.SEND_PACKET, parcel );
                    return true;
                }
            }

            return false;
        }

        /**
         * Process a packet response through the appropriate packet handlers
         * @param parcel The packet request parcel
         */
        public static processResponse( parcel: PacketRequestParcel ): void {

            if ( parcel === undefined ) {
                throw new Error( "ServerManager.processResponse : Empty parcel received" );
            }

            if ( !ServerManager._activeService ) {
                return undefined;
            }

            // If there was a custom call back for this request, invoke the call back and skip handlers.
            if ( parcel.callback ) {
                parcel.callback( parcel );
            } else {
                ServerManager._handlers.forEach( ( handler ) => {
                    if ( handler.serviceType === ServerManager._activeService.serviceType ) {
                        handler.processResponse( ServerManager._activeService, parcel );
                    }
                } );
            }
        }

        /**
         * Returns the active service name, if available
         */
        public static get activeServiceName(): string {
            if ( ServerManager._activeService !== undefined ) {
                return ServerManager._activeService.name;
            }
            return undefined;
        }

        /**
         * Returns the active service type, if available
         */
        public static get activeServiceType(): string {
            if ( ServerManager._activeService !== undefined ) {
                return ServerManager._activeService.serviceType;
            }
            return undefined;
        }

        private static activateService(): void {
            if ( ServerManager._activeService !== undefined ) {
                throw new Error( "ServerManager.activateService : Service is already activated - " + ServerManager._activeService.name );
            }

            let serviceName: string = ServerManager._json.service;
            if ( serviceName === undefined ) {
                zenDiagnostics.warn( "ServerManager.activateService: Service not defined in configuration; continuing" );
            } else {
                ServerManager._activeService = ServerManager._services[serviceName];
                if ( ServerManager._activeService === undefined ) {
                    zenDiagnostics.error( "ServerManager.activateService: Service not registered - " + serviceName );
                } else {
                    ServerManager._activeService.configureFromJSON( ServerManager._json );
                    ServerManager._activeService.activate();
                    Message.postPriority( Zen.ServerMessage.ACTIVATED );
                }
            }

            zenDiagnostics.debug( "Service activated." );
        }

        private static onActivateServiceMessage( message: IMessage ): boolean {
            let json: any = Zen.AssetManager.getAssetData( CoreAsset.SERVICE_CONFIG );
            if ( json !== undefined ) {
                ServerManager._json = json;
                ServerManager.activateService();
            }
            return true;
        }
    }

    ServerManager.initialize();
}