module Zen {

    /**
     * Performs a call to Zen diagnostics. This action completes immediately.
     */
    export class DiagnosticsAction extends Zen.BaseAction {

        private _level: DiagnosticsLogLevel;
        private _message: any;
        private _optionalParams: any[];

        /**
         * 
         * @param level The log level.
         * @param message The message to be logged.
         * @param optionalParams Optional parameters.
         */
        public constructor( level: DiagnosticsLogLevel, message?: any, ...optionalParams: any[] ) {
            super();

            this._level = level;
            this._message = message;
            this._optionalParams = optionalParams;
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            switch ( this._level ) {
                case DiagnosticsLogLevel.ALERT:
                    zenDiagnostics.alert( this._message, ...this._optionalParams );
                    break;
                case DiagnosticsLogLevel.DEBUG:
                    zenDiagnostics.debug( this._message, ...this._optionalParams );
                    break;
                case DiagnosticsLogLevel.ERROR:
                    zenDiagnostics.error( this._message, ...this._optionalParams );
                    break;
                case DiagnosticsLogLevel.INFO:
                    zenDiagnostics.info( this._message, ...this._optionalParams );
                    break;
                case DiagnosticsLogLevel.TRACE:
                    zenDiagnostics.trace( this._message, ...this._optionalParams );
                    break;
                case DiagnosticsLogLevel.LOG:
                    zenDiagnostics.log( this._message, ...this._optionalParams );
                    break;
                case DiagnosticsLogLevel.WARN:
                    zenDiagnostics.warn( this._message, ...this._optionalParams );
                    break;
                default:
                    zenDiagnostics.error( `DiagnosticsLogLevel '${DiagnosticsLogLevel[this._level]}' not supported in this action.` );
                    break;
            }
            this.complete();
        }
    }
}