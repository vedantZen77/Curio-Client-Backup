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
         * Message that will set the text showing the number of free spins awarded when entering the feature.
         * Parcel must contain an object of data shape like: { text: "12" }
         */
        DO_SET_SPINS_AWARDED = "Game.FreeSpin.Operations.DO_SET_SPINS_AWARDED",
    }
}