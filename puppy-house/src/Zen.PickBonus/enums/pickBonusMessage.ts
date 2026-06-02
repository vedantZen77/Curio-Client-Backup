namespace Zen.PickBonus {

    /**
     * Messages which control or represent the state of the pick bonus.
     * These are either received or sent by instances of {@link PickBonusManager}.
     */
    export enum PickBonusMessage {

        /** 
         * Indicates that the pick bonus should begin. This triggers the pick items to be generated.
         * This should be called as soon as your objects may potentially be visible regardless of if they are pickable yet,
         * since the objects won't be generated until this is called for the first time.
         */
        BONUS_START = "Zen.PickBonus.PickBonusMessage.BONUS_START",

        /** 
         * Indicates that the pick bonus should activate, allowing objects to actually be picked.
         */
        BONUS_ACTIVATE = "Zen.PickBonus.PickBonusMessage.BONUS_ACTIVATE",

        /** 
         * Forces the pick bonus to sync its state with the state from the packet.
         * 
         * This forces all items that have picked in the current bonus game into the {@link PickBonusItemState.SELECTED} state,
         * and triggers the {@link IPickBonusHandler.onPick} callback for all registered pick handlers.
         */
        UPDATE_STATE = "Zen.PickBonus.PickBonusMessage.UPDATE_STATE",

        /** 
         * Forces the pick bonus to reset its state as if a new pick bonus with no picks made was beginning.
         *
         * This forces all items that have picked in the current bonus game into the {@link PickBonusItemState.UNSELECTED} state,
         * and triggers the {@link IPickBonusHandler.onReset} callback for all registered pick handlers.
         */
        RESET_STATE = "Zen.PickBonus.PickBonusMessage.RESET_STATE",

        /**
         * Tells pick bonus manager to enter auto pick mode. This will cause the managers to automatically selected another
         * unselected item at random, and continue to do so after each subsequent pick resolves.
         * 
         * Once started, this process can be cancelled by posting {@link Zen.PickBonus.PickBonusMessage.DO_AUTO_PICK_STOP}.
         */
        DO_AUTO_PICK_START = "Zen.PickBonus.PickBonusMessage.DO_AUTO_PICK_START",

        /**
         * Tells pick bonus manager to exit auto pick mode. This will cause the manager to stop automatically selecting further
         * items. If a selection was already in progress when this was received, it will still resolve naturally, but afterwards
         * no further auto picks will be made.
         */
        DO_AUTO_PICK_STOP = "Zen.PickBonus.PickBonusMessage.DO_AUTO_PICK_STOP",

        /**
         * Sent when the pick bonus win presentation summary should begin.
         */
        DO_PICK_BONUS_SUMMARY_START = "Zen.PickBonus.PickBonusMessage.DO_PICK_BONUS_SUMMARY_START",

        /**
         * Sent when the pick bonus win presentation summary is shown on refresh.
         */
        DO_PICK_BONUS_SUMMARY_REFRESH = "Zen.PickBonus.PickBonusMessage.DO_PICK_BONUS_SUMMARY_REFRESH",

        /** 
         * Sent by the pick bonus manager when the bonus is completed.
         * The completed bonus game will be sent as the message parcel.
         */
        ON_BONUS_COMPLETE = "Zen.PickBonus.PickBonusMessage.ON_BONUS_COMPLETE",

        /** 
         * Sent by the pick bonus manager when the bonus is completed.
         * The analytics data related to the current bonus will be sent as the message parcel.
         */
        BONUS_COMPLETE_ANALYTICS = "Zen.PickBonus.PickBonusMessage.BONUS_COMPLETE_ANALYTICS",

        /**
         * Notification that an item has been selected, prior to sending the request
         */
        ON_ITEM_PRE_PICKED = "Zen.PickBonus.PickBonusMessage.ON_ITEM_PRE_PICKED",

        /**
         * Notification that an item has been successfully picked, after the server response
         */
        ON_ITEM_PICKED = "Zen.PickBonus.PickBonusMessage.ON_ITEM_PICKED",
    }
}