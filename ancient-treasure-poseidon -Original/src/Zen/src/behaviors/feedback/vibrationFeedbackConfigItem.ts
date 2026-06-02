/// <reference path="vibrationFeedbackBehavior.ts" />
/// <reference path="vibrationFeedbackBehaviorConfig.ts" />
/// <reference path="vibrationFeedbackLoopConfigItem.ts" />

module Zen {

    /**
     * Configuration for a single entry that defines a vibration feedback affect.
     */
    export class VibrationFeedbackConfigItem {

        /**
         * List of durations for each vibration in the pattern. Times are in MS.
         * NOTE: The component will play the first vibrate based on feedbackDuration then it will wait the pauseDuration of the same index.
         */
        public feedbackDurations: number[];

        /**
         * List of times to pause after each vibrate.
         * NOTE: The component will play the first vibrate based on feedbackDuration then it will wait the pauseDuration of the same index.
         */
        public pauseDurations: number[];

        /**
         * Details about looping this item.
         */
        public loopInformation: VibrationFeedbackLoopConfigItem;

        /**
         * The meesage to begin this sequence.
         */
        public startMessage: string;

        /**
         * Optional cut off message
         */
        public stopMessage?: string;
    }
}