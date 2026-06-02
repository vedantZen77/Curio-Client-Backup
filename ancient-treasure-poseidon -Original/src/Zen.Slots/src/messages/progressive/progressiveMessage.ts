module Zen.Slots {

    /**
     * Message IDs for progressive jackpot messages
     */
    export enum ProgressiveMessage {

        /**
         * Message sent when progressive jackpot information is updated
         * @type {IProgressiveState}
         */
        UPDATE = "Zen.Slots.ProgressiveMessage.UPDATE",

        /**
         * Message that can be listened to be the game when a mega win notification needs to be presented
         * NOTE: Here mega win refers to Derivco terminology
         * 
         * // FIXME: In Titan, the determination of whether a mega win is to be shown is done by the GameServiceAdapter
         *           and the packet response. That being said, this message is likely deprecated... Need more info.
         */
        MEGA_WIN_TRIGGERED = "Zen.Slots.ProgressiveMessage.MEGA_WIN_TRIGGERED",

        /**
         * Message posted by the game when it is an appropriate time to show a pending mega win notification
         * NOTE: Here mega win refers to Derivco terminology
         */
        SHOW_MEGA_WIN = "Zen.Slots.ProgressiveMessage.SHOW_MEGA_WIN",

        /**
         * Message listened to by the game when a mega win notification is closed and game flow can resume
         * NOTE: Here mega win refers to Derivco terminology
         */
        MEGA_WIN_COMPLETE = "Zen.Slots.ProgressiveMessage.MEGA_WIN_COMPLETE",

        /**
         * Message listened to by the progressive manager which starts progressives if they are currently stopped.
         */
        START = "Zen.Slots.ProgressiveMessage.START",

        /**
         * Message listened to by the progressive manager which stops progressives if they are currently started.
         */
        STOP = "Zen.Slots.ProgressiveMessage.STOP",

        /**
         * Changes the displayed infobar jackpot win notification to the one specified in the parcel.
         * Includes a string ID for which message to display in the form displayId: `Jackpot_${jackpot.uniqueId}`
         */
        DO_CHANGE_INFOBAR_DISPLAY = "Zen.Slots.ProgressiveMessage.DO_CHANGE_INFOBAR_DISPLAY"
    }
}