module Zen.Slots {

    /**
     * Message IDs for client messages
     */
    export enum ClientMessage {

        /**
         * Prefix of message when an "in game menu" item is selected
         * Should concatenate the ID of the item selected, such as...
         *      Message.postPriority( ClientMessage.MENU_SELECTED + ":responsiblegaming" );
         */
        MENU_SELECTED = "Client.MenuSelected",

        /**
         * Message when "Play for real" is clicked
         */
        PLAY_FOR_REAL = "Client.PlayForReal",

        /**
         * Message when "Responsible gaming" is clicked
         * 
         * NOTE: This should only be used by the link IN THE PAYTABLE.
         * Console item links should be using the "in game menu" interface.
         */
        RESPONSIBLE_GAMING = "Client.ResponsibleGaming",

        /**
         * Message when "exit to lobby" is clicked
         * 
         * NOTE: This functionality is different than the "lobby" option
         * in the in game menu
         */
        EXIT_TO_LOBBY = "Client.ExitToLobby",

        /**
         * Update the balance in the casino client (top bar, for example)
         * @type {number}
         */
        UPDATE_BALANCE = "Client.UpdateBalace",

        /**
         * Update the bet size in the casino client (top bar, for example)
         * @type {number}
         */
        UPDATE_BET_SIZE = "Client.UpdateBetSize",

        /**
         * Update the win amount in the casino client (top bar, for example)
         * @type {number}
         */
        UPDATE_WIN_AMOUNT = "Client.UpdateWinAmount",

        /**
         * Retrieves the analytics data from anyone willing to provide it.
         * Parcel should start as an empty dictionary, and everyone optionally adds to it
         * @type {Dictionary}
         */
        REQUEST_ANALYTICS_DATA = "Client.RequestAnalyticsData",

        /**
         * Retrieves custom data that client service will use for analytics as part of a spin request
         * Parcel should start as an empty dictionary, and everyone optionally adds to it
         * NOTE: This is requested on spin STOP, not spin START. Game states would have changed already.
         * @type {Dictionary}
         */
        REQUEST_CLIENT_ANALYTICS_DATA = "Client.RequestClientAnalyticsData",

        /**
         * Message theoretically sent whenever the device is locked.
         * 
         * Arguably, V sends this message more than it should - like on focus changes or the like -
         * so use sparingly.
         * 
         * It is also only sent when the game is in MOBILE mode.
         */
        DEVICE_LOCKED = "Client.DeviceLocked",

        /**
         * This message is sent in response to a return of focus.  It is only sent in MOBILE mode.
         */
        DEVICE_FOCUS_RESTORED = "Client.DeviceFocusRestored",
    }
}