module Zen.Slots {

    /**
     * Interface for a bonus pick request
     */
    export class BonusPickRequest {

        /**
         * (Optional) The name of the bonus game for which the pick action is targeted
         */
        public bonusGame?: string;

        /**
         * The index of the item being picked
         */
        public item: number;
    }
}