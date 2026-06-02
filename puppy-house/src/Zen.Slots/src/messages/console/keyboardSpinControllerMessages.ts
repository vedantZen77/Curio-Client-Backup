module Zen.Console {

    /**
     * Messages for controlling continuous spin behavior during forced turbo mode
     */
    export enum KeyboardSpinControllerMessages {

        /**
         * Pauses the continuous spin timer when a big win occurs during forced turbo.
         * This allows the big win banner and win value to be displayed before the next spin.
         */
        PAUSE_CONTINUOUS_SPIN = "KeyboardSpinController.PAUSE_CONTINUOUS_SPIN",

        /**
         * Resumes the continuous spin timer after a big win delay has elapsed.
         */
        RESUME_CONTINUOUS_SPIN = "KeyboardSpinController.RESUME_CONTINUOUS_SPIN",

        /**
         * Posted when the player releases the key (hold ended). Used so the big win pause
         * behavior can cancel its auto-dismiss timer and let the big win stay until spin/click.
         */
        HOLD_ENDED = "KeyboardSpinController.HOLD_ENDED",
    }
}

