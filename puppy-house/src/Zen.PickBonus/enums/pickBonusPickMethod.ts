module Zen.PickBonus {

    /**
     * Represents the different methods which can be used to pick an item.
     */
    export enum PickBonusPickMethod {

        /**
         * The item was picked manually by a user.
         */
        MANUAL = "Zen.PickBonus.PickBonusPickMethod.MANUAL",

        /**
         * The item was picked automatically by the pick manager via autopick.
         */
        AUTO_PICK = "Zen.PickBonus.PickBonusPickMethod.AUTO_PICK",
    }
}