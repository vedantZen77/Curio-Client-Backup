module Zen.Console {

    /**
     * Interface for a console menu item.
     */
    export interface IConsoleMenuItem {

        /**
         * The name of this menu item game object.
         */
        name: string;

        /**
         * The id associated with this button, can be used for notification codes.
         */
        id: string;

        /**
         * The localized string id of this menu item.
         */
        stringId: string;

        /**
         * The iniial visible state of the menu item.
         */
        isVisible: boolean;

        /**
         * The initial enable state of the menu item.
         */
        isEnabled: boolean;

        /**
         * Associative array of display state name to component name.  These components make up the "visual state(s)" for the button.
         */
        displayComponents: Dictionary<string>;

        /**
         * Messages posted when clicked.
         */
        postMessages: string[];

        /**
         * Messages posted when toggled.
         */
        postMessagesToggle: string[];

        /**
         * Messages posted when untoggled.
         */
        postMessagesUntoggle: string[];

        /**
         * Messages to listen for to select this button.
         */
        selectOnMessages: string[];

        /**
         * Messages to listen for to deselect this button.
         */
        deselectOnMessages: string[];

        /**
         * Names of behaviors to link to this button.
         */
        behaviors: string[];

        /**
         * Name of the radio group for this menu item.
         */
        radioGroup: string;

        /**
         * If true, this menu item should not be created at all when launching on mobile.
         */
        excludeOnMobile: boolean;

        /**
         * If true, menu button will be part of the "extended" menu.
         */
        extended: boolean;

        /**
         * If true, this menu item is provided by the system. The system is responsible for
         * determining if this menu item should be available or not.
         */
        system: boolean;

        /**
         * Optional data key in data manager that must evaluate to true in order for this menu item to
         * be displayed.
         */
        dataKey: string;
    }
}