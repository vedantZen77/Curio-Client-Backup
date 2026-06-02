module Zen.Slots {

    /**
     * General purpose game-specific data properties.
     */
     export enum PurchaseData {

        /**
         * Given an inputted purchase index, is it currently available for the game.
         * This currently does not verify Game State or game specific conditions but environmental and financial limits.
         * This can be used with the data input of the purchase index, or requested with the purchase index concat'ed onto it like below:
         * "${Zen.Slots.Data.IS_PURCHASE_INDEX_AVAILABLE}:{purchaseIndex}"
         */
        IS_PURCHASE_INDEX_AVAILABLE = "Zen.Slots.PurchaseData.IS_PURCHASE_INDEX_AVAILABLE",

        /**
         * Maximum allowed purchase cost
         */
        MAX_ALLOWED_PURCHASE_COST = "Zen.Slots.PurchaseData.MAX_ALLOWED_PURCHASE_COST",
     }
}