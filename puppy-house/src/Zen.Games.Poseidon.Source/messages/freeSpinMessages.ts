module Game.FreeSpin {

    /**
     * Free spin operations.
     */
    export enum Operations {

        /**
         * Triggers the free spin's total spins meter to pulse and spring back.
         */
        DO_PULSE_TOTAL_SPINS_METER = "Game.FreeSpin.Operations.DO_PULSE_TOTAL_SPINS_METER",

        /**
         * Message posted along with a parcel that contains the count and the total free spins awarded
         * to update the control with real values without any tweens or other decorator commands.
         */
        DO_UPDATE_SPIN_COUNT_METER = "Game.FreeSpin.Operations.DO_UPDATE_SPIN_COUNT_METER",

        /**
         * Message that will set the text of the free spins meter.
         * Parcel must contain an object of data shape like: { text: "1/20" }
         */
        DO_SET_SPIN_COUNT_METER = "Game.FreeSpin.Operations.DO_SET_SPIN_COUNT_METER",

        /**
         * Message that will set the text of the free spins remaining label.
         * Parcel must contain an object of data shape like: { text: "FREE SPINS LEFT 9" }
         */
        DO_SET_SPINS_REMAINING_METER = "Game.FreeSpin.Operations.DO_SET_SPINS_REMAINING_METER",

        /**
         * Message that will set the text showing the active multipliers available during free spins.
         * Parcel must contain an object of data shape like: { text: "20 30 50 100" }
         */
        DO_SET_ACTIVE_MULTIPLIERS = "Game.FreeSpin.Operations.DO_SET_ACTIVE_MULTIPLIERS",

        /**
         * Message that will set the text showing the number of free spins awarded when entering the feature.
         * Parcel must contain an object of data shape like: { text: "12" }
         */
        DO_SET_SPINS_AWARDED = "Game.FreeSpin.Operations.DO_SET_SPINS_AWARDED",
        /**
         * Message that will set the summary text shown in the Free Spins summary modal.
         * Parcel must contain an object of data shape like: { text: "IN 12 FREESPINS" }
         */
    DO_SET_SPINS_SUMMARY_TEXT = "Game.FreeSpin.Operations.DO_SET_SPINS_SUMMARY_TEXT",

        /**
         * Message that will control the visibility of the "Last Free Spin" text and hide/show
         * the "Free Spins Left" header. Parcel must contain: { show: true/false }
         */
    DO_SET_LAST_FREE_SPIN_VISIBILITY = "Game.FreeSpin.Operations.DO_SET_LAST_FREE_SPIN_VISIBILITY",
    }
}