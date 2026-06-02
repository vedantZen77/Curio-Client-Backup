module Zen.CasinoSystemAdapter {

    /**
     * Container for menu item information
     * 
     * Replaces "dynamicMenu.getMenuItems" call which has been deprecated in Titan
     */
    export interface IMenuItem {

        /**
         * The menu item ID
         */
        id: string;

        /**
         * The tag of the button, used by localization
         */
        textLabel: string;

        /**
         * The API call to query whether this is enabled or not
         */
        apiQuery?: string;

        /**
         * The API call to make when the menu option is selected
         */
        apiClick: string;
    }
}