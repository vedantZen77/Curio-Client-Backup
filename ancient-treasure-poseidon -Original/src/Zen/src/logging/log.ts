module Zen {

    /**
     * Log level enumeration. Sets the verbosity of the log output. Only messages with a log level or higher will be 
     * logged.
     */
    export enum LogLevel {

        /**
         * Low-level log messages and higher will be logged. These messages are typically frequent and verbose, often
         * containing raw data output for debugging purposes.
         */
        DATA,

        /**
         * Mid-level debug messages and higher will be logged. Typically, these messages are semi-frequent.
         */
        DEBUG,

        /**
         * High-level info messages and higher will be logged. Typically, these messages denote important information
         * and events but are not high in frequency.
         */
        INFO,

        /**
         * Only warnings and higher will be logged.
         */
        WARN,

        /**
         * Only errors will be logged.
         */
        ERROR,

        /**
         * Completely silent; no messages will be logged.
         */
        SILENT
    }

    /**
     * The Log class allows for easy and flexible logging, by allowing for any number of IDebugLoggers to be attached
     * via `Log.addLog()`. An IDebugLogger may output to a browser's console, make a request on an external REST
     * service, or any number of external data stores that may be required in the future.
     */
    export class Log {

        /** The log level.  Default: LogLevel.DATA */
        public static logLevel: LogLevel = LogLevel.DATA;

        /** Indicates whether to log actions.  Default: true. */
        public static logActions: boolean = true;

        /** Indicates whether to log dividing lines.  Default: true. */
        public static logDivs: boolean = true;

        private static _loggers: IDebugLogger[] = [];

        /**
         * Log constructor, which should never be called. Throws an exception if called. Though it is a private
         * constructor, we still throw an error in case it is accessed via raw javascript.
         */
        private constructor() {
            throw new Error( "The Log class should not be instantiated, and instead accessed via its static methods." );
        }

        /**
         * Destruction routine.
         */
        public static destroy(): void {

            // Destroy loggers.
            if ( Log._loggers ) {
                Log._loggers.forEach( ( l ) => l.destroy() );
            }

            Log._loggers = undefined;
        }

        /**
         * Adds an IDebugLogger that can hook into debug messages, 
         * allowing the logger to save/display the messages in whichever
         * way it may choose.
         * @param logger    An instantiated IDebugLogger instance.
         */
        public static addLogger( logger: IDebugLogger ): void {
            this._loggers.push( logger );
        }

        /**
         * Logs an ERROR message to all added loggers.
         * @param message   Debug message.
         * @param caller    Optional debug caller.
         */
        public static error( message: string, caller?: any ): void {
            if ( Log.logLevel <= LogLevel.ERROR ) {
                this._loggers.forEach( ( l ) => l.error( message, caller ) );
            }
        }

        /**
         * Logs a WARN message to all added loggers.
         * @param message   Debug message.
         * @param caller    Optional debug caller.
         */
        public static warn( message: string, caller?: any ): void {
            if ( Log.logLevel <= LogLevel.WARN ) {
                this._loggers.forEach( ( l ) => l.warn( message, caller ) );
            }
        }

        /**
         * Logs an INFO message to all added loggers. INFO level messages are usually
         * high-level and denotes an important but non-frequent event.
         * @param message   Debug message.
         * @param caller    Optional debug caller.
         */
        public static info( message: string, caller?: any ): void {
            if ( Log.logLevel <= LogLevel.INFO ) {
                this._loggers.forEach( ( l ) => l.info( message, caller ) );
            }
        }

        /**
         * Logs a DEBUG message to all added loggers. DEBUG level messages are mid-level
         * messages, usually for often non-important events that occur, but can help
         * with debugging if ever necessary.
         * 
         * @param message   Debug message.
         * @param caller    Optional debug caller.
         */
        public static debug( message: string, caller?: any ): void {
            if ( Log.logLevel <= LogLevel.DEBUG ) {
                this._loggers.forEach( ( l ) => l.debug( message, caller ) );
            }
        }

        /**
         * Logs a DATA message to all added loggers. DATA messages are usually low-level
         * and perhaps very frequent and spammy. Useful for targetted debug scenarios,
         * but would usually be filtered out visually or explicitly.
         * @param message   Debug message.
         * @param caller    Optional debug caller.
         */
        public static data( message: string, caller?: any ): void {
            if ( Log.logLevel <= LogLevel.DATA ) {
                this._loggers.forEach( ( l ) => l.data( message, caller ) );
            }
        }

        /**
         * Logs a dividing line to all added loggers.
         */
        public static div(): void {
            if ( Log.logDivs ) {
                this._loggers.forEach( ( l ) => l.div() );
            }
        }

        /**
         * Logs a header to all added loggers.
         * @param message   Debug message.
         * @param caller    Optional debug caller.
         */
        public static header( message: string, caller?: any ): void {
            if ( Log.logDivs ) {
                this._loggers.forEach( ( l ) => l.header( message, caller ) );
            }
        }

        /**
         * Logs a footer to all added loggers.
         * @param message   Debug message.
         * @param caller    Optional debug caller.
         */
        public static footer( message: string, caller?: any ): void {
            if ( Log.logDivs ) {
                this._loggers.forEach( ( l ) => l.footer( message, caller ) );
            }
        }
    }
}