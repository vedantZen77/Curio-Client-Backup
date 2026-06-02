
module Zen {

    /**
     * Web socket client implementation.
     */
    export class ReconnectingWebSocket {

        /** Setting this to true is the equivalent of setting all instances of ReconnectingWebSocket.debug to true. */
        public static debugAll = false;

        /** Whether WebSocket was forced to close by this client */
        private _forcedClose: boolean = false;

        /** Whether WebSocket opening timed out */
        private _timedOut: boolean = false;

        /** List of WebSocket sub-protocols */
        private _protocols: string[] = [];

        /** The underlying WebSocket */
        private _webSocket: WebSocket;

        /**  url this client socket is connecting to */
        private _url: string;

        /** These can be altered by calling code */
        public debug: boolean = false;

        /** Time to wait before attempting reconnect (after close) */
        public reconnectInterval: number = 1000;

        /** Time to wait for WebSocket to open (before aborting and retrying) */
        public timeoutInterval: number = 2000;

        /** Should only be used to read WebSocket readyState */
        public readyState: number;

        /**
         * Creates a new instance of the web socket client.
         * @param url - url to connect to -- ws://host:port, or wss:/host:port if you are connecting to a secured server.
         * @param protocols - Optional web socket protocols, may be omitted if url specifies this already as suggested above.
         */
        public constructor( url: string, protocols: string[] = [] ) {
            this._url = url;
            this._protocols = protocols;
            this.readyState = WebSocket.CONNECTING;
            this.connect( false );
        }

        /**
         * Connection open event.
         */
        public onopen: ( ev: Event ) => void = ( event: Event ) => { };

        /**
         * Connection closed event.
         */
        public onclose: ( ev: CloseEvent ) => void = ( event: CloseEvent ) => { };

        /**
         * Connection in progress event.
         */
        public onconnecting: () => void = () => { };

        /**
         * Message received event.
         */
        public onmessage: ( ev: MessageEvent ) => void = ( event: MessageEvent ) => { };

        /**
         * Host communication error event.
         */
        public onerror: ( ev: Event ) => void = ( event: Event ) => { };

        /**
         * Connect to the configured host.
         * @param reconnectAttempt True if we should attempt to reconnect upon failure.
         */
        public connect( reconnectAttempt: boolean ): void {
            this._webSocket = new WebSocket( this._url, this._protocols );

            this.onconnecting();

            // var timeout = setTimeout(() => {
            //    this.log("ReconnectingWebSocket", "connection-timeout", this.url);
            //    this.timedOut = true;
            //    localWs.close();
            //    this.timedOut = false;
            // }, this.timeoutInterval);

            this._webSocket.onopen = ( event: Event ) => {
                // clearTimeout(timeout);
                this.readyState = WebSocket.OPEN;
                reconnectAttempt = false;
                this.onopen( event );
            };

            this._webSocket.onclose = ( event: CloseEvent ) => {
                // clearTimeout(timeout);
                this._webSocket = null;
                if ( this._forcedClose ) {
                    this.readyState = WebSocket.CLOSED;
                    this.onclose( event );
                } else {
                    this.readyState = WebSocket.CONNECTING;
                    this.onconnecting();
                    if ( !reconnectAttempt && !this._timedOut ) {
                        this.onclose( event );
                    }
                    setTimeout( () => {
                        this.connect( true );
                    }, this.reconnectInterval );
                }
            };

            this._webSocket.onmessage = ( event ) => {
                this.onmessage( event );
            };

            this._webSocket.onerror = ( event ) => {
                this.onerror( event );
            };
        }

        /**
         * Send data buffer
         * @param data - Data buffer to send
         */
        public send( data: any ): void {
            if ( this._webSocket ) {
                this._webSocket.send( data );
            } else {
                throw new Error( "INVALID_STATE_ERR: Pausing to reconnect websocket" );
            }
        }

        /**
         * Attempts to close the web socket connection.
         * @returns True if the websocket was FORCEFULLY closed. This should always be true if the web socket exists.
         */
        public close(): boolean {
            if ( this._webSocket ) {
                this._forcedClose = true;
                this._webSocket.close();
                return true;
            }
            return false;
        }

        /**
         * Additional public API method to refresh the connection if still open (close, re-open).
         * For example, if the app suspects bad data / missed heart beats, it can try to refresh.
         *
         * @returns True if the websocket was closed.
         */
        public refresh(): boolean {
            if ( this._webSocket ) {
                this._webSocket.close();
                return true;
            }
            return false;
        }
    }
}