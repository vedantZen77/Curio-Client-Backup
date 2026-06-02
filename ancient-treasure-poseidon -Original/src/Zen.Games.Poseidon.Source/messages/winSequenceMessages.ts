module Game.WinSequence {

    /**
     * Individual win sequence operations.
     */
    export enum Operations {

        /**
         * Posted to trigger the presentation of a single win sequence.  The parcel must be a WinSequenceContext.
         * Each win presentation phase can present one or more win sequences.
         * @type {WinSequenceContext}
         */
        DO_SHOW_SEQUENCE = "Game.WinSequence.Operations.DO_SHOW_SEQUENCE",

        /**
         * Posted to immediately terminate and cleanup any in-progress win sequence.
         */
        DO_INTERRUPT_SEQUENCE = "Game.WinSequence.Operations.DO_INTERRUPT_SEQUENCE",

        /**
         * Posted to display an individual payline.
         * The parcel will be an object with:
         * - `paylineId`: for the numeric payline index; 0-based
         * - `symbolCount`: for the number of winning symbols on the line
         * @type {object}
         */
        DO_SHOW_PAYLINE = "Game.WinSequence.Operations.DO_SHOW_PAYLINE",

        /**
         * Posted to display the win amount aligned for a particular payline.
         * The parcel will be an object with:
         * - `paylineId`: for the numeric payline index; 0-based
         * - `symbolCount`: for the number of winning symbols on the line
         * - `text`: for the line win amount
         * @type {object}
         */
        DO_SHOW_WIN_AMOUNT = "Game.WinSequence.Operations.DO_SHOW_WIN_AMOUNT",

        /**
         * Posted to display payline number and win amount for a particular payline.
         * The differences of this message from DO_SHOW_WIN_AMOUNT is the format of the parcel
         * and the intended purpose.  This display is intended for games that don't show
         * an over-reels payline win breakdown.  It exists to satisfy DGC regulations.
         * The parcel is an individual IWinSequence, or undefined.
         * @type {Zen.Slots.IWinSequence | undefined}
         */
        DO_SHOW_PAYLINE_INFO = "Game.WinSequence.Operations.DO_SHOW_PAYLINE_INFO",

        /**
         * Posted to set the visibility of win boxes based on specific positions.
         * The message parcel is an array of visArea positions to show win boxes for.
         * All unspecified visArea positions will have their win box hidden
         * (an empty array can be passed to hide all win boxes).
         * @type {number[]}
         */
        DO_SHOW_WIN_BOXES = "Game.WinSequence.Operations.DO_SHOW_WIN_BOXES",

        /**
         * Posted to immediately hide all paylines, win boxes, and payline win amounts.
         */
        DO_HIDE_EFFECTS = "Game.WinSequence.Operations.DO_HIDE_EFFECTS",
    }

    /**
     * Individual win sequence notifications.
     */
    export enum Notifications {

        /**
         * Optionally posted by an executing win presentation phase action to signal an intermediary point in
         * execution in which the sequence manager could gracefully change course.
         */
        ON_SEQUENCE_STEPPED = "Game.WinSequence.Notifications.ON_SEQUENCE_STEPPED",

        /**
         * Posted when the display of an individual win sequence has completed, whether naturally or by interruption.
         * Each win presentation phase can present one or more win sequences.
         */
        ON_SEQUENCE_COMPLETED = "Game.WinSequence.Notifications.ON_SEQUENCE_COMPLETED",
    }
}