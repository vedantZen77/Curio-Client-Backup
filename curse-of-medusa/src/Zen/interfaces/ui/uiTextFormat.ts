module Zen {

    /**
     * Enumerations that represent how a UI text should be displayed.
     */
    export enum UITextFormat {

        /**
         * Text will not formatted, it will be displayed as-is.
         */
        NONE = "none",

        /**
         * Text will be formatted as currency.
         */
        CURRENCY = "currency",

        /**
         * Text will be formatted as coins.
         */
        COINS = "coins"
    }
}
