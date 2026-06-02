/// <reference path="../../../enums/bonusGame/bonusPickType.ts" />
/// <reference path="IBonusPickResult.ts" />

module Zen.Slots {

    /**
     * Container for an individual pick in a bonus game
     */
    export interface IBonusPick {

        /**
         * The item ID of the bonus game
         */
        readonly id: string;

        /**
         * (Optional) Who picked this item
         */
        readonly pickedBy?: BonusPickType;

        /**
         * (Optional) Who picked this item, by level (not sure what that means)
         */
        readonly pickedByLevel?: BonusPickType;

        /**
         * Array of results
         */
        readonly results: IBonusPickResult[];
    }
}