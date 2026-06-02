module Zen.Slots {

    /**
     * Collection of message codes sent and/or received by the casino adapter
     */
    export enum CasinoAdapterMessage {
        /**
         * Message sent by simplified paytable for when scrolling should be enabled
         */
        SCROLL_ENABLE = "Zen.Slots.CasinoAdapterMessage.SCROLL_ENABLE",

        /**
         * Message sent by simplified paytable for when scrolling should be disabled
         */
        SCROLL_DISABLE = "Zen.Slots.CasinoAdapterMessage.SCROLL_DISABLE",

        /**
         * Message sent by casino adapter when the top bar is shown
         */
        TOP_BAR_SHOWN = "Zen.Slots.CasinoAdapterMessage.TOP_BAR_SHOWN",

        /**
         * Message sent by casino adapter when the "OK" button in the insufficient funds dialog is pressed
         */
        INSUFFICIENT_FUNDS_OK = "Zen.Slots.CasinoAdapterMessage.INSUFFICIENT_FUNDS_OK",

        /**
         * Message sent by simplified paytable for when the paytable is opened
         */
        PAYTABLE_OPENED = "Zen.Slots.CasinoAdapterMessage.PAYTABLE_OPENED",

        /**
         * Message sent by simplified paytable for when the paytable is closed
         */
        PAYTABLE_CLOSED = "Zen.Slots.CasinoAdapterMessage.PAYTABLE_CLOSED",

        /**
         * Message sent to show optional overlays
         */
        SHOW_OVERLAYS = "Zen.Slots.CasinoAdapterMessage.SHOW_OVERLAYS",

        /**
         * Message sent to hide optional overlays
         */
        HIDE_OVERLAYS = "Zen.Slots.CasinoAdapterMessage.HIDE_OVERLAYS",
    }
}