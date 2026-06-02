module Game.Anticipation {

    /**
     * Anticipation event operations.
     */
    export enum Operations {

        /**
         * Signal that the anticipation land timings should be recalculated
         */
        DO_UPDATE_TIMINGS = "Game.Anticipation.Operations.DO_UPDATE_TIMINGS",

        /**
         * Tell the regular symbol group cascade anticipation to begin.
         */
        DO_CASCADE_ANTICIPATION = "Game.Anticipation.Operations.DO_CASCADE_ANTICIPATION",

        /**
         * Tell the cascade anticipation for the bonus group to start
         */
        DO_BONUS_REEL_CASCADE_ANTICIPATION = "Game.Anticipation.Operations.DO_BONUS_REEL_CASCADE_ANTICIPATION"
    }

    /**
     * Anticipation event notifications.
     */
    export enum Notifications {

        /**
         * Posted when anticipation has started.
         */
        ON_ANTICIPATION_STARTED = "Game.Anticipation.Notifications.ON_ANTICIPATION_STARTED",

        /**
         * Posted when anticipation starts on any reel.
         */
        ON_ANY_REEL_STARTED = "Game.Anticipation.Notifications.ON_ANY_REEL_STARTED",

        /**
         * Posted when anticipation starts on an explicitly-defined reel. The anticipation ID and the
         * reel index are appended to this code.
         *
         * Ex: "<MESSAGE_CODE>:<ANTICIPATION_ID>:<REEL_INDEX>"
         */
        ON_EXPLICIT_REEL_STARTED = "Game.Anticipation.Notifications.ON_EXPLICIT_REEL_STARTED",

        /**
         * Posted when anticipation completes on any reel.
         */
        ON_ANY_REEL_COMPLETED = "Game.Anticipation.Notifications.ON_ANY_REEL_COMPLETED",

        /**
         * Posted when anticipation completes on an explicitly-defined reel. The anticipation id and the
         * reel index are appended to this code.
         *
         * Ex: "<MESSAGE_CODE>:<ANTICIPATION_ID>:<REEL_INDEX>"
         */
        ON_EXPLICIT_REEL_COMPLETED = "Game.Anticipation.Notifications.ON_EXPLICIT_REEL_COMPLETED",

        /**
         * Posted when all of anticipation has completed.
         */
        ON_ANTICIPATION_COMPLETED = "Game.Anticipation.Notifications.ON_ANTICIPATION_COMPLETED",

        /**
         * Posted when all of regular cascade anticipation has completed.
         */
        ON_CASCADE_ANTICIPATION_COMPLETED = "Game.Anticipation.Notifications.ON_CASCADE_ANTICIPATION_COMPLETED",

        /**
         * Posted when all of bonus cascade anticipation has completed.
         */
        ON_BONUS_REEL_CASCADE_ANTICIPATION_COMPLETED = "Game.Anticipation.Notifications.ON_BONUS_REEL_CASCADE_ANTICIPATION_COMPLETED",

        /**
         * Post on anticipation complete when a successive anticipation symbol landed during the bonus reel anticipation sequence.
         */
        ON_BONUS_REEL_CASCADE_ANTICIPATION_HIT = "Game.Anticipation.Notifications.ON_BONUS_REEL_CASCADE_ANTICIPATION_HIT"
    }
}