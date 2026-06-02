namespace Zen.PickBonus {

    /**
     * Represents the possible selection states of a pick bonus item.
     */
    export enum PickBonusItemState {

        /**
         * An unselected item.
         */
        UNSELECTED,

        /**
         * An item which is transitioning to the selected state. Items are in this state from when they are selected
         * by the user until the server response returns AND all pick handlers have signaled that they have completed
         * the onPick handling via emitting from their {@link IPickBonusPickHandler.onPickHandlingComplete}.
         */
        SELECTING,

        /**
         * A selected item. These are the items which have been selected by the user and which have had all onPick
         * functionality performed against them by the registered pick handlers.
         */
        SELECTED
    }
}