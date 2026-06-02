module Zen.Slots {

    /**
     * Container for the "in game menu" options provided by the casino system
     */
    export interface ISystemMenuItem {

        /**
         * The unique ID of the menu option
         */
        readonly id: string;

        /**
         * The text of the item
         */
        readonly text: string;

        /**
         * The long description of the item
         */
        readonly description?: string;

        /**
         * Whether the item is enabled or disabled. By default, if it has a callback it's enabled
         */
        readonly enabled: boolean;
    }
}