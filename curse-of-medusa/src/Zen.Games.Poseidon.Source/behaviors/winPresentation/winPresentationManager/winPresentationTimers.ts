module Game {

    /**
     * Configuration set for win presentation timings
     */
    export class WinPresentationTimers {

        /**
         * Initial delay before the sequence is shown
         */
        public initialDelay: number = 0.0;

        /**
         * The duration of the win sequence presentation
         */
        public duration: number = 1.0;

        /**
         * Returns a WinPresentationTimers instance with the same values as this one.
         */
        public clone(): WinPresentationTimers {
            const timers = new WinPresentationTimers();
            timers.initialDelay = this.initialDelay;
            timers.duration = this.duration;
            return timers;
        }
    }
}
