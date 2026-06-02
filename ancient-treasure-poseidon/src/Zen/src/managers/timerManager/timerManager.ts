module Zen {

    /**
     * Manages timers which are connected to the game's update loop. This means that when the loop is paused, so are the
     * attached timers.
     */
    export class TimerManager {

        /**
         * Dictionaries to track registered timers.
         */
        private static _activeTimers: Dictionary<UpdateTimer> = {};

        /**
         * Constructor hidden to prevent instatiation.
         */
        private constructor() {
        }

        /**
         * Performs updates on all active timers in this manager.
         * @param dt The delta time in seconds since the last update frame.
         */
        public static update( dt: number ): void {
            for ( let key in TimerManager._activeTimers ) {
                if ( TimerManager._activeTimers.hasOwnProperty( key ) ) {
                    const timer = TimerManager._activeTimers[key];
                    if ( timer.update( dt ) ) {

                        // If the timer was not already deactivated or restarted
                        // while its update processed then it can, and should, be safely deactivated now
                        if ( TimerManager._activeTimers[key] === timer && TimerManager._activeTimers[key].hasElapsed() ) {
                            TimerManager.destroyTimer( timer );
                        }
                    }
                }
            }
        }

        /**
         * Creates a new timer with the given name and starts it. The name should be unique;
         * otherwise an existing timer with this name will be overwritten.
         * @param name The name of the timer to start. This should be unique; otherwise an existing timer with this name will be overwritten.
         * @param duration The amount of time in seconds that the timer will last.
         * @param expiryCallback Optional callback to be made when the timer expires.
         * @param params Optional parameters to be passed to the callback function.
         */
        public static startTimer( name: string, duration: number, expiryCallback?: Function, params: any[] = [] ): void {

            if ( !Utilities.exists( duration ) || isNaN( duration ) ) {
                throw new Error( "TimerManager::startTimer A timer must have a numeric duration in seconds: " + name );
            }

            // Always create a new timer, but make sure an existing one is removed first.
            if ( Utilities.exists( TimerManager._activeTimers[name] ) ) {
                zenDiagnostics.warn( `TimerManager::startTimer Timer named '${name}' already exists and is active. Re-creating...` );
                TimerManager._activeTimers[name].destroy();
                delete TimerManager._activeTimers[name];
            }

            TimerManager._activeTimers[name] = new UpdateTimer( name, duration, expiryCallback, params );
        }

        /**
         * Creates a new timer with the given name prefix suffixed with a unique ID and starts it.
         * @param namePrefix The name prefix of the timer to start. Will have a unique ID appended.
         * @param duration The amount of time in seconds that the timer will last.
         * @param expiryCallback Optional callback to be made when the timer expires.
         * @param params Optional parameters to be passed to the callback function.
         * @returns The name of the unique timer.
         */
        public static startUniqueTimer( namePrefix: string, duration: number, expiryCallback?: Function, params: any[] = [] ): string {

            // Add a unique ID to the name prefix.
            const fullName: string = `${namePrefix}:${DataManager.getValue<number>( Zen.Data.Engine.UNIQUE_NUMBER )}`;

            TimerManager.startTimer( fullName, duration, expiryCallback, params );
            return fullName;

        }

        /**
         * Stops a timer with the given name, if it exists and is active. The expiry callback is not made from the timer if
         * this method is used.
         * @param name The name of the timer to stop.
         */
        public static stopTimer( name: string ): void {
            if ( Utilities.exists( TimerManager._activeTimers[name] ) ) {
                TimerManager.destroyTimer( TimerManager._activeTimers[name] );
            }
        }

        /**
         * Restarts the timer from the beginning without changing the duration or callback.
         * @param name The name of the timer to restart.
         */
        public static restartTimer( name: string ): void {

            // Get the active timer and restart.
            if ( TimerManager._activeTimers[name] ) {
                TimerManager._activeTimers[name].restart();
            } else {
                zenDiagnostics.warn( `TimerManager::restartTimer A Timer named '${name}' does not exist.` );
            }
        }

        /**
         * Pause the update of this timer without affecting the elapsed time.
         * @param name The name of the timer to pause.
         */
        public static pauseTimer( name: string ): void {

            // Get the active timer and pause.
            if ( TimerManager._activeTimers[name] ) {
                TimerManager._activeTimers[name].pause();
            } else {
                zenDiagnostics.warn( `TimerManager::pauseTimer A Timer named '${name}' does not exist or is not active.` );
            }
        }

        /**
         * Resume the timer update from where it left off.
         * @param name The name of the timer to resume.
         */
        public static resumeTimer( name: string ): void {

            // Get the active timer and resume.
            if ( TimerManager._activeTimers[name] ) {
                TimerManager._activeTimers[name].resume();
            } else {
                zenDiagnostics.warn( `TimerManager::resumeTimer A Timer named '${name}' does not exist or is not active.` );
            }
        }

        /**
         * Skips a timer with the given name, if it exists and is active. The expiry callback is called.
         * @param name The name of the timer to skip.
         */
        public static skipTimer( name: string ): void {
            if ( Utilities.exists( TimerManager._activeTimers[name] ) ) {
                TimerManager._activeTimers[name].skip();
                TimerManager.destroyTimer( TimerManager._activeTimers[name] );
            } else {
                zenDiagnostics.warn( `TimerManager::skipTimer A Timer named '${name}' does not exist or is not active.` );
            }
        }

        /**
         * Indicates if a timer with the given name exists (regardless of expiry status).
         * @param name The name of the timer to check.
         */
        public static timerExists( name: string ): boolean {
            if ( Utilities.exists( TimerManager._activeTimers[name] ) ) {
                return true;
            }

            return false;
        }

        /**
         * Destroys the given timer, removing it from the active timers dictionary.
         * @param timer The timer to be destroyed.
         */
        private static destroyTimer( timer: UpdateTimer ): void {
            if ( Utilities.exists( TimerManager._activeTimers[timer.name] ) ) {

                // Remove the timer from the dictionary first while `timer.name` is still valid.  The destroy will clear it.
                delete TimerManager._activeTimers[timer.name];
                timer.destroy();
            }
        }
    }
}