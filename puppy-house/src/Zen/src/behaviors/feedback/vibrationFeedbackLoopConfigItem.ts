/// <reference path="vibrationFeedbackBehaviorConfig.ts" />

module Zen {

    /**
     * Defines looping information about a single vibration feedback item.
     */
    export class VibrationFeedbackLoopConfigItem {

        /**
         * Should this loop until explictly stopped.
         */
        public untilStop: boolean = false;

        /**
         * Loop for a specfic amount of loops.
         */
        public count: number;
    }
}