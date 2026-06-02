module Zen {

    /**
     * When executed, either waits a delay or waits for a message, or waits for both if waitForBoth is true.
     */
    export class HandleDelayAndMessageAction extends Zen.BaseAction {

        private _listenCode: string;
        private _receivedMessage: boolean;
        private _timeoutCode: string;

        private _delay: number;
        private _completedDelay: boolean;
        private _timerNamePrefix: string;
        private _timerName: string;

        private _waitForBoth: boolean;
        private _hasCompleted: boolean;

        /**
         * Creates a new message listen action.
         * @param listenCode The message code to listen for.
         * @param delay The amount of time to wait before completion.
         * @param timeoutCode Optional. The message code to be sent when the timeout is hit. Defaults to the listenCode.
         * @param waitForBoth Optional. If true, then the specified message AND delay must have been met for complete to be called.
         */
        public constructor( listenCode: string, delay: number, timeoutCode: string = listenCode, waitForBoth: boolean = false ) {
            super();
            this._listenCode = listenCode;
            this._delay = delay;
            this._timeoutCode = timeoutCode;
            this._receivedMessage = false;
            this._completedDelay = false;
            this._hasCompleted = false;
            this._waitForBoth = waitForBoth;

            this._timerNamePrefix = `HandleDelayAndMessage:${listenCode}:${delay}`;

            /* DEBUG_START */
            // Set debug params
            this.debugParams = { listenCode, delay, timeoutCode, waitForBoth };
            /* DEBUG_END */
        }

        /**
         * Releases resources held by this action.
         */
        public destroy(): void {
            this.unsubscribe( this._listenCode );
            super.destroy();
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any ): HandleDelayAndMessageAction {
            return new HandleDelayAndMessageAction( jsonConfiguration.listenCode, jsonConfiguration.delay, jsonConfiguration.timeoutCode,
                jsonConfiguration.waitForBoth );
        }

        /**
         * Executes this action. In this case, the message is listened for and a delay starts. When the message is
         * received or when the delay finishes (or both, based on settings), this action is complete.
         */
        public execute(): void {
            this.subscribe( this._listenCode, this.onMessageReceived.bind( this ) );
            this._timerName = Zen.TimerManager.startUniqueTimer( this._timerNamePrefix, this._delay, this.onDelayComplete.bind( this ) );
        }

        /**
         * Completes this action.
         */
        public complete(): void {
            this._hasCompleted = true;
            Zen.TimerManager.stopTimer( this._timerName );
            super.complete();
        }

        /**
         * Skips this action.
         */
        public skip(): void {
            this._hasCompleted = true;
            Zen.TimerManager.stopTimer( this._timerName );
            super.skip();
        }

        /**
         * Checks whether or not the conditions have been met for this action to complete.
         */
        private checkCompletion(): void {

            // When listenCode equals timeoutCode and the timeout elapses then checkCompletion will get called twice
            // Prevent calling complete the second time if the action was completed with the first call
            if ( this._hasCompleted ) {
                return;
            }

            if ( this._waitForBoth ) {
                if ( this._receivedMessage && this._completedDelay ) {
                    this.complete();
                }
            } else {
                if ( this._receivedMessage || this._completedDelay ) {
                    this.complete();
                }
            }
        }

        private onMessageReceived(): boolean {
            this._receivedMessage = true;
            this.checkCompletion();
            return true;
        }

        private onDelayComplete(): void {
            this._completedDelay = true;

            if ( Zen.Utilities.exists( this._timeoutCode ) ) {
                Message.postPriority( this._timeoutCode );
            }

            this.checkCompletion();
        }
    }

    ActionManager.registerFactory( HandleDelayAndMessageAction.fromJson, "handleDelayAndMessage" );
}