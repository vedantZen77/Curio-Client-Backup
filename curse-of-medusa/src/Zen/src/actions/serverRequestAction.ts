module Zen {

    /**
     * An action which performs a server request. The action is immediately completed upon execution.
     */
    export class ServerRequestAction extends BaseAction {

        private _requestType: string;
        private _requestData: any;
        private _waitForResponse: boolean;

        /**
         * Creates a new server request action.
         * @param requestType The type of request to be made.
         * @param requestData The data to send along with the request
         */
        public constructor( requestType: string, requestData?: any, waitForResponse: boolean = false ) {
            super();
            this._requestType = requestType;
            this._requestData = requestData;
            this._waitForResponse = waitForResponse;

            // Set debug params
            /* DEBUG_START */
            this.debugParams = requestType;
            /* DEBUG_END */
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any ): ServerRequestAction {
            return new ServerRequestAction( jsonConfiguration.requestType, jsonConfiguration.requestData );
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            if ( !Zen.ServerManager.sendRequest( this._requestType, this._requestData ) ) {
                zenDiagnostics.warn( "Service not active when packet request was sent." );
            } else {
                zenDiagnostics.debug( "request sent." );
            }

            if ( !this._waitForResponse ) {
                this.complete();
            } else {
                this.subscribe( ServerMessage.RECEIVED_RESPONSE, this.onReceivedResponse.bind( this ) );
            }
        }

        /**
         * Call back used when waiting for a response
         */
        private onReceivedResponse( message: Zen.IMessage ): boolean {
            this.complete();
            return true;
        }
    }

    ActionManager.registerFactory( ServerRequestAction.fromJson, "serverRequest" );
}