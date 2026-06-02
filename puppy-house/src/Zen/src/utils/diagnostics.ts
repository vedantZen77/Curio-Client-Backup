/// <reference path="stringUtilities.ts" />
/// <reference path="utilities.ts" />
/// <reference path="reconnecting-websocket.ts" />

module Zen {

    /**
     * Diagnostics log severity enum
     */
    export enum DiagnosticsLogLevel {
        // tslint:disable: completed-docs
        ASSERT,
        DEBUG,
        LOG,
        WARN,
        INFO,
        TRACE,
        ERROR,
        EXCEPTION,
        ALERT,
        // tslint:enable: completed-docs
    }

    /**
     * Diagnostics class implementation.  This class logs to the console, and optionally to Flogger via web sockets.
     */
    export class Diagnostics {

        private static _config: any;
        private static _socket: ReconnectingWebSocket;

        /**
         * Initialize diagnostics
         * @param config
         */
        public static initialize( config: any ) {
            Diagnostics._config = config;
            if ( Diagnostics._config.debugLogServerEnabled ) {
                Diagnostics._config.debugLogServerEnabled = Utilities.exists( Diagnostics._config.debugLogServerUrl );
            }
        }

        /**
         * Returns true if debug metrics are enabled, otherwise false
         */
        public static getDebugMetricsEnabled(): boolean {
            return Diagnostics._config.debugMetricsEnabled;
        }

        // tslint:disable: no-console

        /**
         * Asserts the given boolean expression.
         * @param test - The boolean expression
         * @param message - The message to log
         * @param optionalParams - Optional params.
         */
        public static assert( test?: boolean, message?: string, ...optionalParams: any[] ): void {
            if ( Diagnostics._config.assertEnabled === true ) {
                console.assert( test, message, ...optionalParams );

                if ( Diagnostics._config.debugLogServerEnabled ) {
                    Diagnostics.sendMessage( DiagnosticsLogLevel.ASSERT, message, ...optionalParams );
                }
            }
        }

        /**
         * Log a debug message
         * @param message - the message text
         * @param optionalParams - optional message params
         */
        public static debug( message?: any, ...optionalParams: any[] ): void {
            if ( Diagnostics._config.debugEnabled === true ) {
                console.debug( message, ...optionalParams );

                if ( Diagnostics._config.debugLogServerEnabled ) {
                    Diagnostics.sendMessage( DiagnosticsLogLevel.DEBUG, message, ...optionalParams );
                }
            }
        }

        /**
         * Log a 'log' message
         * @param message - the message text
         * @param optionalParams - optional message params
         */
        public static log( message?: any, ...optionalParams: any[] ): void {
            if ( Diagnostics._config.logEnabled === true ) {
                // console.log( message, ...optionalParams );

                if ( Diagnostics._config.debugLogServerEnabled ) {
                    Diagnostics.sendMessage( DiagnosticsLogLevel.LOG, message, ...optionalParams );
                }
            }
        }

        /**
         * Log a warning message
         * @param message - the message text
         * @param optionalParams - optional message params
         */
        public static warn( message?: any, ...optionalParams: any[] ): void {
            if ( Diagnostics._config.warnEnabled === true ) {
                console.warn( message, ...optionalParams );

                if ( Diagnostics._config.debugLogServerEnabled ) {
                    Diagnostics.sendMessage( DiagnosticsLogLevel.WARN, message, ...optionalParams );
                }
            }
        }

        /**
         * Log an info message
         * @param message - the message text
         * @param optionalParams - optional message params
         */
        public static info( message?: any, ...optionalParams: any[] ): void {
            if ( Diagnostics._config.infoEnabled === true ) {
                console.info( message, ...optionalParams );

                if ( Diagnostics._config.debugLogServerEnabled ) {
                    Diagnostics.sendMessage( DiagnosticsLogLevel.INFO, message, ...optionalParams );
                }
            }
        }

        /**
         * Log a trace message (includes the stacktrace)
         * @param message - the message text
         * @param optionalParams - optional message params
         */
        public static trace( message?: any, ...optionalParams: any[] ): void {
            if ( Diagnostics._config.traceEnabled === true ) {

                // Log the message as a collapsed group so that the lengthy stacktrace does not pollute the console unless
                // the group is manually expanded
                console.groupCollapsed( message, ...optionalParams );

                // Log the message again within the trace, so that the trace doesn't get filtered out when filtering for the message
                console.trace( message );

                console.groupEnd();

                if ( Diagnostics._config.debugLogServerEnabled ) {
                    Diagnostics.sendMessage( DiagnosticsLogLevel.TRACE, message, ...optionalParams );
                }
            }
        }

        /**
         * Log an error message
         * @param message - the message text
         * @param optionalParams - optional message params
         */
        public static error( message?: any, ...optionalParams: any[] ): void {
            if ( Diagnostics._config.errorEnabled === true ) {
                if ( Diagnostics._config.debugLogServerEnabled ) {
                    Diagnostics.sendMessage( DiagnosticsLogLevel.ERROR, message, ...optionalParams );
                }
            }

            // throw exceptions on all errors, regardless of whether it's enabled in the config or not.
            let messageSuffix = ( ( optionalParams?.length > 0 ) ? ":\n" + JSON.stringify( optionalParams, null, 2 ) : "" );
            throw new Error( message + messageSuffix );
        }

        /**
         * Log an exception message
         * @param message - the message text
         * @param optionalParams - optional message params
         */
        public static exception( message?: any, ...optionalParams: any[] ): void {
            if ( Diagnostics._config.errorEnabled === true ) {
                console.exception( message, ...optionalParams );

                if ( Diagnostics._config.debugLogServerEnabled ) {
                    Diagnostics.sendMessage( DiagnosticsLogLevel.EXCEPTION, message, ...optionalParams );
                }
            }
        }

        /**
         * Log an group message
         * @param message - the message text
         * @param optionalParams - optional message params
         */
        public static group( message?: any, ...optionalParams: any[] ): void {
            if ( Diagnostics._config.groupEnabled === true ) {
                console.group( message, ...optionalParams );
            }
        }

        /**
         * End a group
         */
        public static groupEnd(): void {
            if ( Diagnostics._config.groupEnabled === true ) {
                console.groupEnd();
            }
        }

        /**
         * Display an alert dialog and log a message
         * @param message - the message text
         * @param optionalParams - optional message params
         */
        public static alert( message?: any, ...optionalParams: any[] ): void {
            if ( Diagnostics._config.alertEnabled === true ) {
                if ( Diagnostics._config.debugLogServerEnabled ) {
                    Diagnostics.sendMessage( DiagnosticsLogLevel.ALERT, message, ...optionalParams );
                }
                alert( message );
            }
        }

        /**
         * Start timer, log time stamp.
         * @param timerName - Named timer id.
         */
        public static timerStart( timerName: string ): void {
            if ( Diagnostics._config.timersEnabled === true ) {
                console.time( timerName );
            }
        }

        /**
         * Stop timer, log time stamp and dt.
         * @param timerName - Named timer id.
         */
        public static timerStop( timerName: string ): void {
            if ( Diagnostics._config.timersEnabled === true ) {
                console.timeEnd( timerName );
            }
        }

        /* DEBUG_START */
        /**
         * Quickly sets the state of all debugging options.
         * Not compiled in release builds
         * @param state 
         */
        public static setState( state: boolean ): void {
            Diagnostics._config.assertEnabled = state;
            Diagnostics._config.debugEnabled = state;
            Diagnostics._config.logEnabled = state;
            Diagnostics._config.warnEnabled = state;
            Diagnostics._config.infoEnabled = state;
            Diagnostics._config.traceEnabled = state;
            Diagnostics._config.exceptionEnabled = state;
            Diagnostics._config.errorEnabled = state;
            Diagnostics._config.debugMetricsEnabled = state;
            Diagnostics._config.messageLoggingEnabled = state;
            Diagnostics._config.debugLogServerEnabled = ( state && Utilities.exists( Diagnostics._config.debugLogServerUrl ) );
        }
        /* DEBUG_END */

        /**
         * Send message to log server
         * @param level - the log level
         * @param message - the message text
         * @param optionalParams - optional message params
         */
        private static sendMessage( level: DiagnosticsLogLevel, message?: any, ...optionalParams: any[] ) {
            if ( !Diagnostics._config.debugLogServerEnabled ) {
                return;
            }

            if ( !Diagnostics._socket ) {
                // url example = 'localhost:3000' ==> becomes ==> 'ws://localhost:3000'
                try {
                    Diagnostics._socket = new ReconnectingWebSocket( Diagnostics._config.debugLogServerUrl );
                    Diagnostics._socket.debug = true;
                } catch ( e ) {
                    console.warn( "Web Socket error." + e );
                }
            }

            let msg: string = DiagnosticsLogLevel[level] + ":" + message;

            try {
                if ( Diagnostics._socket && Diagnostics._socket.readyState === WebSocket.OPEN ) {
                    Diagnostics._socket.send( msg );
                } else {
                    console.info( "Not connected to log server yet..." );
                }
            } catch ( e ) {
                console.warn( "Web Socket send error." + e );
            }
        }
    }
}

// == URL parameter method of handling the diagnostics flag(s) ==
/**
 * Global var that indicates if we are running the game in debug mode from localhost.
 */
const zenDiagnosticsEnabled: boolean = ( ( Zen.StringUtilities.getURLParameter( "zenDebug" ) === "true" ) || ( document.location.hostname === "localhost" ) );

/**
 * Diagnostics/Logging config settings.
 */
const zenDiagnosticsConfig: any = {
    assertEnabled: zenDiagnosticsEnabled,
    debugEnabled: zenDiagnosticsEnabled,
    logEnabled: zenDiagnosticsEnabled,
    warnEnabled: zenDiagnosticsEnabled,
    infoEnabled: zenDiagnosticsEnabled,
    traceEnabled: zenDiagnosticsEnabled,
    errorEnabled: zenDiagnosticsEnabled,
    exceptionEnabled: zenDiagnosticsEnabled,
    groupEnabled: zenDiagnosticsEnabled && ( Zen.StringUtilities.getURLParameter( "zenDebugGroups" ) !== "false" ),
    alertEnabled: ( Zen.StringUtilities.getURLParameter( "zenDebugAlerts" ) === "true" ),
    timersEnabled: ( Zen.StringUtilities.getURLParameter( "zenDebugTimers" ) === "true" ),
    debugMetricsEnabled: zenDiagnosticsEnabled,
    messageLoggingEnabled: zenDiagnosticsEnabled,
    debugLogServerUrl: Zen.StringUtilities.getURLParameter( "zenDebugLogServerUrl" ),
    debugLogServerEnabled: zenDiagnosticsEnabled,
};
Zen.Diagnostics.initialize( zenDiagnosticsConfig );

/**
 * The global Zen diagnostics class instance.
 */
const zenDiagnostics = Zen.Diagnostics;
