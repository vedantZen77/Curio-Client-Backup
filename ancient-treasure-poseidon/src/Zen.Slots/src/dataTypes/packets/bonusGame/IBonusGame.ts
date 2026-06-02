/// <reference path="../../../enums/bonusGame/bonusState.ts" />
/// <reference path="IBonusPick.ts" />

module Zen.Slots {

    /**
     * Container for bonus game information
     */
    export interface IBonusGame {

        /**
         * The ID of the bonus game
         */
        readonly id: string;

        /**
         * The state of the bonus game
         */
        readonly state: BonusState;

        /**
         * The amount won in this bonus game
         */
        readonly winAmount: number;

        /**
         * The array of items available to be picked in this bonus game
         */
        readonly items: string[];

        /**
         * (Optional) The maximum number of picks that can be made in this bonus game
         */
        readonly maxPicksAllowed?: number;

        /**
         * (Optional) Array of picks
         */
        readonly picks?: IBonusPick[];
    }
}