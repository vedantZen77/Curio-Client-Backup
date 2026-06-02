module Zen.Slots {

    /**
     * A self-contained counter mechanism for progressive jackpots. Automatically
     * updates itself based on values passed in from update packets via calls to
     * resetState().
     */
    export class ProgressiveCounter {

        private _totalUpdateSeconds: number;
        private _id: string;
        private _timerId: string;
        private _totalSteps: number = 0;
        private _stepTimeSeconds: number = 1.0;
        private _valueUpdateMessageCode: string;

        private _step: number = 0;
        private _startValue: number = 0;
        private _endValue: number = 0;
        private _currentValue: number = 0;
        private _isPaused: boolean = false;

        /**
         * Creates a new progressive counter.
         * @param config The configuration for this counter.
         * @param totalUpdateMS The amount of time in milliseconds that the jackpot should take to reach its endValue.
         */
        public constructor( config: ProgressiveCounterConfig, totalUpdateMS: number ) {
            this._id = config.id;
            this._valueUpdateMessageCode = config.valueUpdateMessageCode;
            this._totalUpdateSeconds = totalUpdateMS / 1000;
            this._timerId = `ProgressiveCounterStateTimer_Id_${this._id}:${Zen.DataManager.getValue<string>( Zen.Data.Engine.UNIQUE_NUMBER )}`;
        }

        /**
         * Read the numeric equivalent to the current display value for this counter.
         */
        public get displayValue(): number {
            return this._currentValue;
        }

        /**
         * Pauses this counter.
         */
        public pause(): void {
            if ( !this._isPaused ) {

                // Stop the timer.
                TimerManager.stopTimer( this._timerId );

                this._isPaused = true;
            }
        }

        /**
         * Resumes this counter.
         */
        public resume(): void {
            if ( this._isPaused ) {

                // Stop the timer.
                TimerManager.stopTimer( this._timerId );

                TimerManager.startTimer( this._timerId, this._stepTimeSeconds, this.onTimerExpired.bind( this ) );

                this._isPaused = false;
            }
        }

        /**
         * Should be called whenever a packet response is recieved from the server
         * containing jackpot updates, but is a jackpot reset.
         * @param startValue The start value of the jackpot.
         * @param endValue The end value of the jackpot.
         * @param totalUpdateMS The amount of time in milliseconds that the jackpot should take to reach its endValue.
         * @param setValueImmediate Indicates if the value should be set immediately instead of transitioning. Useful for refreshes. Uses startValue.
         */
        public resetState( startValue: number, endValue: number, totalUpdateMS: number, setValueImmediate: boolean ): void {
            if ( setValueImmediate ) {
                Message.post( this._valueUpdateMessageCode, startValue );
            }

            this._totalUpdateSeconds = totalUpdateMS / 1000;
            this._startValue = startValue;
            this._currentValue = startValue;
            this._endValue = endValue;

            this.resetSteps();
        }

        /**
         * Should be called whenever a packet response is recieved from the server
         * containing jackpot updates, but is not a jackpot reset.
         * @param endValue The end value of the jackpot.
         * @param totalUpdateMS The amount of time in milliseconds that the jackpot should take to reach its endValue.
         */
        public updateState( endValue: number, totalUpdateMS: number ): void {
            this._totalUpdateSeconds = totalUpdateMS / 1000;
            this._endValue = endValue;

            // Move the start value to the current value.
            this._startValue = this._currentValue;

            this.resetSteps();
        }

        /**
         * Reset step information.
         */
        private resetSteps(): void {

            // Immediately stop any running timers.
            TimerManager.stopTimer( this._timerId );

            this._step = 0;

            // Make sure the total steps match either the total number of seconds or the difference
            // between start and end, whichever is less.
            this._totalSteps = Math.min( this._totalUpdateSeconds, this._endValue - this._startValue );
            if ( this._totalSteps > 0 ) {
                TimerManager.startTimer( this._timerId, this._stepTimeSeconds, this.onTimerExpired.bind( this ) );
            }
        }

        /**
         * Callback for when the internal timer expires.
         */
        private onTimerExpired(): void {

            // Calculate the next amount on the timeline.
            this._step++;
            if ( this._step > this._totalSteps ) {
                return;
            }
            let diff = this._endValue - this._startValue;
            this._currentValue = Math.min( Math.round( this._startValue + ( this._step / this._totalSteps ) * diff ), this._endValue );

            // Send out a message with the new value
            Message.post( this._valueUpdateMessageCode, this._currentValue );

            // Ensure the timer is fully stopped first.
            TimerManager.stopTimer( this._timerId );

            // Start the timer again.
            TimerManager.startTimer( this._timerId, this._stepTimeSeconds, this.onTimerExpired.bind( this ) );
        }
    }
}