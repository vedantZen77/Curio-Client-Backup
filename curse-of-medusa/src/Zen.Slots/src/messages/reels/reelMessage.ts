module Zen.Slots {

    /**
     * Messages specific to reels
     */
    export enum ReelMessage {

        /**
         * Message sent when reels start the spin sequence
         */
        SPIN_START = "Reel.SpinStart",

        /**
         * Message sent when the reels end the spin sequence, before win presentation
         */
        SPIN_STOP = "Reel.SpinStop",

        /**
         * Message sent when the win presentation begins
         */
        WIN_PRESENTATION_START = "Reel.WinPresentationStart",

        /**
         * Message sent when the win presentation ends. If there is no win presentation, 
         * this is sent immediately when the reels stop.
         */
        WIN_PRESENTATION_END = "Reel.WinPresentationEnd",

        /**
         * Signals a quick stop
         */
        SIGNAL_QUICK_STOP = "signalQuickStop",

        /**
         * Posted to allow tapping the vis area or pressing a key (typically the space bar) to trigger quick stop
         */
        DO_ALLOW_TAP_OR_KEY_PRESS_TO_QUICK_STOP = "Zen.Slots.ReelMessage.DO_ALLOW_TAP_OR_KEY_PRESS_TO_QUICK_STOP",

        /**
         * Posted to disallow tapping the vis area or pressing a key (typically the space bar) to trigger quick stop
         */
        DO_DISALLOW_TAP_OR_KEY_PRESS_TO_QUICK_STOP = "Zen.Slots.ReelMessage.DO_DISALLOW_TAP_OR_KEY_PRESS_TO_QUICK_STOP"
    }
}