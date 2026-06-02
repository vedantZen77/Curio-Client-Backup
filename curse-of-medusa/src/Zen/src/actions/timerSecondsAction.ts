module Zen {

    /**
     * An action which waits for a given amount of time before completing by default or
     * if holdUntilElapsed is passed in the constructor as false, will simply start a timer
     * and continue. 
     * 
     * If useUniqueTimer is passed as false, the passed name will be used directly as the timer name.
     * You may use VerifyTimerElapsedAction elsewhere in your action queue with this name to verify that the timer has 
     * elapsed, and if it has not to hold up processing further actions until such time as the named timer elapsed.
     *
     * This action is connected to the update loop, and thus will be paused if the window
     * loses focus.
     */
    export class TimerSecondsAction extends BaseAction {

        /**
         * The name of this action.
         */
        private _name: string;

        /**
         * The name of the timer associated with this action.
         */
        private _timerName: string;

        /**
         * Whether to hold the completion of this action until the associated timer elapses.
         * DEFAULT: true
         */
        private _holdUntilElapsed: boolean = true;

        /**
         * Whether to generate a uniquely named timer for this action.
         * DEFAULT: true
         */
        private _useUniqueTimer: boolean = true;

        /**
         * The callback to call on completion of the associated timer.
         */
        private _callback: () => void;

        /**
         * Whether this action is complete.
         */
        private _isComplete: boolean = false;

        /**
         * The amount of time to pass in seconds before the timer is considered elapsed.
         */
        protected _duration: number;

        /**
         * Creates a new TimerSecondsAction action.
         * @param name The name of this action. Will be used to make the name of the associated timer.
         * @param duration The amount of time to pass in seconds before the timer is considered elapsed.
         * @param completionCallback The callback function to call when this timer elapses.
         * @param holdUntilElapsed true by default. If true action will wait until elapsed.
         *                         If false action completes after starting the timer.
         * @param useUniqueTimer Whether to generate a uniquely named timer for this action.
         * DEFAULT: true
         */
        public constructor( name: string, duration: number, completionCallback?: () => void,
            holdUntilElapsed: boolean = true, useUniqueTimer: boolean = true ) {
            super();
            this._name = name;
            this._duration = duration;
            this._callback = completionCallback;
            this._holdUntilElapsed = holdUntilElapsed;
            this._useUniqueTimer = useUniqueTimer;

            // Set debug params
            /* DEBUG_START */
            this.debugParams = { name, duration };
            /* DEBUG_END */
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): TimerSecondsAction {
            const completeImmediately = Utilities.valueOrDefault( jsonConfiguration.completeImmediately, false );
            return new TimerSecondsAction( jsonConfiguration.name, jsonConfiguration.duration, () => { }, !completeImmediately );
        }

        /**
         * Executes this action. This action is completed after the specified amount of time passes.
         */
        public execute(): void {

            // Decide which timer generation funciton to use.
            const generationFunction: Function = this._useUniqueTimer ? TimerManager.startUniqueTimer : TimerManager.startTimer;

            // zenDiagnostics.debug( "TimerAction is waiting for: " + this._duration + " seconds..." );
            this._timerName = generationFunction( this._name, this._duration, this.onTimerElapsed.bind( this ) );

            if ( !this._holdUntilElapsed ) {
                this.complete();
            }
        }

        /**
         * Completes this action.
         */
        public complete(): void {
            // zenDiagnostics.debug( "TimerAction is completed after " + this._duration + " seconds." );
            this._isComplete = true;
            super.complete();
        }

        /**
         * Skips this action, immediately completing it.
         */
        public skip(): void {
            if ( !this._isComplete ) {
                TimerManager.stopTimer( this._timerName );
            }
        }

        private onTimerElapsed(): void {
            if ( Utilities.exists( this._callback ) ) {
                this._callback();
            }

            if ( this._holdUntilElapsed ) {
                this.complete();
            }
        }
    }

    ActionManager.registerFactory( TimerSecondsAction.fromJson, "startTimer" );
}