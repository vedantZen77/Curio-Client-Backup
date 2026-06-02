/* DEBUG_START */
module Zen {

    /**
     * A debug utility class that can be attached to an action queue and prints out
     * useful and formatted information that allows for tracking during the lifecycle
     * of the queue.
     */
    export class ActionLogger {

        private static _nameColor: string = "#888888";
        private static _queuedColor: string = "#FFFF00";
        private static _executeColor: string = "#00FF00";
        private static _paramsColor: string = "#666666";
        private static _padding = 40;
        private static _divWidth = 80;

        private _actionQueue: IActionQueue;
        private _divThick: string = "";
        private _divThin: string = "";

        /**
         * Constructs a new instance.
         * @param actionQueue   Reference to the action queue this logger will output.
         */
        public constructor( actionQueue: IActionQueue ) {
            this._actionQueue = actionQueue;

            for ( let i = 0; i < ActionLogger._divWidth; i++ ) {
                this._divThick += "=";
                this._divThin += "-";
            }
        }

        /**
         * Prints a header and a queue start message with action queue name to the console.
         */
        public printQueueStart(): void {
            zenDiagnostics.debug( this._divThick );
            zenDiagnostics.debug( StringUtilities.pad( "Starting queue: " + this._actionQueue.name, ActionLogger._padding, " " ) );
            zenDiagnostics.debug( this._divThin );
        }

        /**
         * Prints a footer and a queue complete message with action queue name to the console.
         */
        public printQueueComplete(): void {
            zenDiagnostics.debug( this._divThin );
            zenDiagnostics.debug( StringUtilities.pad( "Queue completed: " + this._actionQueue.name, ActionLogger._padding, " " ) );
            zenDiagnostics.debug( this._divThick );
        }

        /**
         * Prints all queued actions to the console.
         * @param entries
         */
        public printFullQueue( entries: IActionEntry[] ): void {
            for ( let i = 0; i < entries.length; i++ ) {
                let action = entries[i].action;
                let name = action["constructor"]["name"];
                let output = "[" + i + "]" + " " + name;
                this.print( "[QUEUED]", output, ActionLogger._queuedColor, action.debugParams );
            }
        }

        /**
         * Prints an action execution message.
         * @param action Action about to be executed.
         */
        public printActionExecution( action: IAction ): void {
            let name = action["constructor"]["name"];
            let output = name;
            this.print( "[EXECUTE]", output, ActionLogger._executeColor, action.debugParams );
        }

        /**
         * Prints to the console.
         * @param caption   Message caption.
         * @param caller    Caller of the print (typically the action itself)
         * @param color     Color for messages.
         * @param params    Optional params to be included in the output.
         */
        private print( caption: string, caller: string, color: string, params?: any ): void {
            let left = "%c " + this._actionQueue.name;
            left += " %c " + caption;
            left = StringUtilities.pad( left, ActionLogger._padding, " " );

            let right = caller + " %c ";

            if ( Utilities.exists( params ) ) {
                right += JSON.stringify( params );
            }

            zenDiagnostics.debug( left + " " + right,
                "color: " + ActionLogger._nameColor,
                "color: " + color,
                "color: " + ActionLogger._paramsColor
            );
        }
    }
}
/* DEBUG_END */