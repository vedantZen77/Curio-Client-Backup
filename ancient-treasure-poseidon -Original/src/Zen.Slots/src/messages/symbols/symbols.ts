module Zen.Slots.Messages.Symbols {

    /**
     * Symbols notifications.
     */
    export enum Notifications {

        /**
         * Posted when a display symbol is about to be swapped to a different symbol.
         */
        ON_SYMBOL_SWAP_STARTED = "Zen.Slots.Messages.Symbols.Notifications.ON_SYMBOL_SWAP_STARTED",

        /**
         * Posted when a display symbol has finished swapped to a different symbol.
         */
        ON_SYMBOL_SWAP_COMPLETED = "Zen.Slots.Messages.Symbols.Notifications.ON_SYMBOL_SWAP_COMPLETED"
    }
}