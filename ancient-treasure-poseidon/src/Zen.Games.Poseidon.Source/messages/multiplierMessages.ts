module Game.Multiplier {

    /**
     * Operations for the infinitely stacking multiplier in free spins.
     */
    export enum Operations {

        /**
         * Triggers the multiplier increment animation to be performed.
         * 
         * Parcel must contain an object of data shape like: { text: "1x" }
         * The number in the example parcel.text will be reflective of the current active multiplier.
         */
        DO_PRESENT_MULTIPLIER_INCREMENT = "Game.Multiplier.Operations.DO_PRESENT_MULTIPLIER_INCREMENT",

        /**
         * Triggers the multiplier meter to immediately update with the current multiplier value.
         * 
         * Parcel must contain an object of data shape like: { text: "1x" }
         * The number in the example parcel.text will be reflective of the current active multiplier.
         */
        DO_SET_MULTIPLIER_TEXT = "Game.Multiplier.Operations.DO_SET_MULTIPLIER_TEXT",
    }

    /**
     * Notifications for events related to the multiplier.
     */
    export enum Notifications {

        /**
         * Sent after the presentation of the multiplier's increment has completed.
         */
        ON_MULTIPLIER_PRESENTATION_COMPLETE = "Game.Multiplier.Notifications.ON_MULTIPLIER_PRESENTATION_COMPLETE",
    }
}