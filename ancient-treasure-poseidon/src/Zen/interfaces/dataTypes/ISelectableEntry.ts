module Zen {

    /**
     * Any item that can be selected from a selection list array by a selector must implement this.
     * Use to reference another object by using the item key, or apply directly to an object to directly select it.
     */
    export interface ISelectableEntry {

        /** 
         * Name ID to use to look up details about a selected item in a dictionary
         * Required in any selectable item 
         */
        itemKey: string;

        /**
         * When the random value is greater than the threshold, this item is selected
         * This value is maintained by the selectors
         */
        threshold?: number;

        /** 
         * How heavy to weight the selection of this item when randomly selecting it from an array
         * If unset random selectors will set it to 1
         */
        weight?: number;
    }
}