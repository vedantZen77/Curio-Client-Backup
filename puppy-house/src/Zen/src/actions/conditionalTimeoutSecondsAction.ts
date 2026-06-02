module Zen {

    /**
     * Conditionally waits for the provided number of seconds.
     */
    export class ConditionalTimeoutSecondsAction extends BaseAction {

        /**
         * The name of this action.
         */
        private _name: string;

        /**
         * The name of the timer associated with this action.
         */
        private _timerName: string;

        /**
         * The amount of time to pass in seconds before the timer is considered elapsed.
         */
        private _delaySeconds: number;

        /**
         * The condition under which this timer will run. If false, this completes immediately.
         */
        private _condition: () => boolean;

        /**
         * Whether this action is complete.
         */
        private _isComplete: boolean = false;

        /**
         * Creates a new ConditionalTimeoutSecondsAction action.
         * @param name The name of this action. Will be used to make the name of the associated timer.
         * @param delaySeconds The amount of time in seconds before the timer is considered elapsed
         * @param condition The condition under which this timer will run. If false, this completes immediately.
         */
        public constructor( name: string, delaySeconds: number, condition: () => boolean ) {
            super();
            if ( !Utilities.exists( condition ) ) {
                throw new Error( "ConditionalTimeoutSecondsAction requires a condition function: () => boolean" );
            }
            this._name = "ConditionalTimeoutSecondsAction_" + name;
            this._condition = condition;
            this._delaySeconds = delaySeconds;

            /* DEBUG_START */
            this.debugParams = delaySeconds;
            /* DEBUG_END */
        }

        /**
         * Skips this action.
         */
        public skip(): void {
            if ( !this._isComplete ) {
                TimerManager.stopTimer( this._timerName );
            }
            super.skip();
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            if ( this._condition() === true ) {
                this._timerName = TimerManager.startUniqueTimer( this._name, this._delaySeconds, this.complete.bind( this ) );
            } else {
                this.complete();
            }
        }

        /**
         * Completes this action.
         */
        public complete(): void {
            this._isComplete = true;
            super.complete();
        }
    }
}