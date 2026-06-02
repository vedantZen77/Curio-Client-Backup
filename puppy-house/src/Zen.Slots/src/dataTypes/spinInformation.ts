/// <reference path="../enums/spin/spinMethod.ts" />

module Zen.Slots {

    /**
     * Container of information relevant to a spin. Used by, among other things, metrics
     */
    export class SpinInformation {

        /**
         * Whether the spin is a "quick spin" or not
         */
        public isQuickSpin: boolean;

        /**
         * The speed tier used for this spin.
         */
        public spinSpeed: SpinSpeed;

        /**
         * The type of spin
         */
        public spinMethod: string;

        /**
         * Whether the spin was interrupted or not
         */
        public isStopPressed: boolean;

        /**
         * Whether this spin should stop autoplay or not
         */
        public shouldStopAutoplay: boolean;

        /**
         * ID of reels that are being respun through ReelBet
         */
        public respinReels?: string;

        /**
         * Create a new SpinInformation instance
         */
        public constructor() {
            this.isQuickSpin = false;
            this.spinSpeed = SpinSpeed.NORMAL;
            this.spinMethod = SpinMethod.CLICK; // Default
            this.isStopPressed = false;
            this.shouldStopAutoplay = false;
        }
    }
}
