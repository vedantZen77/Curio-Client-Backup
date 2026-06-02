module Zen {

    /**
     * Font color used for warning messages.
     */
    const colorWarn: string = "#666600";

    /**
     * Font color used for info messages.
     */
    const colorInfo: string = "#FFFFFF";

    /**
     * Font color used for debug messages.
     */
    const colorDebug: string = "#999999";

    /**
     * Font color used for data messages.
     */
    const colorData: string = "#444444";

    /**
     * The WebLogger outputs to the browser's console output view. It adds formatting and coloring to help ease the
     * human-parsing of what may be very lengthy and verbose logs, hopefully aiding to make debugging easier.
     */
    export class WebLogger implements IDebugLogger {

        private _divWidth: number;
        private _divThin: string;
        private _divThick: string;

        /**
         * Creates a new instance of a WebLogger.
         * @param padding   Determines the amount of prefixed padding before the debug message. Default: 40
         * @param divWidth  Determines the width of a divider (both thin and thick). Default 120
         */
        public constructor( divWidth: number = 120 ) {
            this._divWidth = divWidth;

            // Build divs as to avoid rebuilding the string every time
            this._divThin = "";
            this._divThick = "";
            for ( let i = 0; i < divWidth; i++ ) {
                this._divThin += "-";
                this._divThick += "=";
            }
        }

        /**
         * Destructor.
         */
        public destroy() {

        }

        /**
         * Outputs an ERROR debug message.
         * @param message   Debug message.
         * @param caller    Debug caller.
         */
        public error( message: string, caller?: any ): void {
            zenDiagnostics.error( " !! ERROR: " + message );
        }

        /**
         * Outputs a WARN debug message.
         * @param message   Debug message.
         * @param caller    Debug caller.
         */
        public warn( message: string, caller?: any ): void {
            this.print( "  ! " + message, colorWarn, caller );
        }

        /**
         * Outputs a INFO debug message.
         * @param message   Debug message.
         * @param caller    Debug caller.
         */
        public info( message: string, caller?: any ): void {
            this.print( " >> " + message, colorInfo, caller );
        }

        /**
         * Outputs a DEBUG debug message.
         * @param message   Debug message.
         * @param caller    Debug caller.
         */
        public debug( message: string, caller?: any ): void {
            this.print( "  > " + message, colorDebug, caller );
        }

        /**
         * Outputs a DATA debug message.
         * @param message   Debug message.
         * @param caller    Debug caller.
         */
        public data( message: string, caller?: any ): void {
            this.print( "    " + message, colorData, caller );
        }

        /**
         * Outputs a thin div line.
         */
        public div(): void {
            this.print( this._divThin, colorInfo );
        }

        /**
         * Outputs a header.
         * @param message   Header message.
         * @param caller    Header caller.
         */
        public header( message: string, caller: any ): void {
            this.print( this._divThick, colorInfo, caller );
            this.print( " >> " + message, colorInfo, caller );
            this.div();
        }

        /**
         * Outputs a footer.
         * @param message   Footer message.
         * @param caller    Footer caller.
         */
        public footer( message: string, caller: any ): void {
            this.div();
            this.print( " >> " + message, colorInfo, caller );
            this.print( this._divThick, colorInfo, caller );
        }

        /**
         * Prints an output message to the web console.
         * @param message
         * @param color
         * @param background
         */
        private print( message: string, color: string, caller?: any ): void {
            let outMessage: string = "%c" + message;
            let outColor: string = "color: " + color + ";";

            if ( Utilities.exists( caller ) ) {
                zenDiagnostics.log( outMessage, outColor, caller );
            } else {
                zenDiagnostics.log( outMessage, outColor );
            }
        }
    }
}