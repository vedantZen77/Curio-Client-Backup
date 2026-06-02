module Zen {

    /**
     * An internally-used timer class which tracks individually set timers.
     */
    export class UpdateTimer implements IDestroyable {
        private _name: string;
        private _duration: number = 0;
        private _elapsed: number = 0;
        private _callback: Function;
        private _callbackParams: any[];
        private _isPaused: boolean = false;

        /**
         * Creates a new update timer.
         * @param name The name of this timer.
         * @param duration The duration, in seconds, of this timer.
         * @param expiryCallback The callback to be made when this timer expires.
         * @param params Optional parameters to pass to callback function.
         */
        public constructor( name: string, duration: number, expiryCallback: Function, params: any[] = [] ) {

            if ( !Utilities.exists( duration ) || isNaN( duration ) ) {
                throw new Error( "A timer must have a numeric duration in seconds: " + name );
            }

            this._name = name;
            this._duration = duration;
            this._callback = expiryCallback;
            this._callbackParams = params;
        }

        /**
         * Gets the name of this timer.
         */
        public get name(): string {
            return this._name;
        }

        /**
         * Performs update routines on this timer. Returns true if expired on this update; otherwise false.
         * @param dt The delta time in seconds since the last update.
         * @returns Whether the timer has elapsed this frame.
         */
        public update( dt: number ): boolean {

            if ( this._isPaused ) {
                return false;
            }

            if ( this._elapsed >= this._duration ) {
                this.onComplete();
                return true;
            }

            // Update elapsed time after the update. This is to prevent immediate completion of a timer
            // with a duration less than one frame.
            this._elapsed += dt;

            return false;
        }

        /**
         * Destroys this timer.
         */
        public destroy(): void {
            this._name = undefined;
            this._duration = undefined;
            this._callback = undefined;
            this._elapsed = undefined;
        }

        /**
         * Skips the timer and calls its callback
         */
        public skip(): void {
            this._elapsed = this._duration;
            this.update( 0 );
        }

        /**
         * Restarts the timer from the beginning without changing the duration.
         */
        public restart(): void {
            this._elapsed = 0;
        }

        /**
         * Pause the update of this timer without affecting the elapsed time.
         */
        public pause(): void {
            this._isPaused = true;
        }

        /**
         * Resume the timer update from where it left off.
         */
        public resume(): void {
            this._isPaused = false;
        }

        /**
         * Returns whether this timer has elapsed.
         * @returns Whether this timer has elapsed.
         */
        public hasElapsed(): boolean {
            if ( this._elapsed >= this._duration ) {
                return true;
            }

            return false;
        }

        /**
         * Executed when this timer elapses.
         */
        private onComplete(): void {
            if ( Utilities.exists( this._callback ) ) {
                this._callback( ...this._callbackParams );
            }
        }
    }
}