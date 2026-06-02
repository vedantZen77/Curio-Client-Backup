module Zen.Slots {

    /**
     * Enumerations for various inputs/queries relating to SymbolMatrices.
     */
    export enum SymbolMatrixInputs {

        /**
         * Performs a reset.
         */
        RESET = "SymbolMatrixInputs.Reset",

        /**
         * Signals a quick stop requested. Note that this does not guarantee that quick stop will
         * occur, but that the player has requested it.
         */
        REQUEST_QUICK_STOP = "signalQuickStop",

        /**
         * Quick stop has been requested.
         */
        QUICK_STOP_REQUESTED = "quickStopRequested",

        /**
         * The current SymbolMatrix mode.
         */
        MODE = "SymbolMatrixInputs.Mode",

        /**
         * Requests a mode change. This message should be sent when a mode is requesting
         * to be changed, not necessarily to listen for _when_ a mode has successfully
         * been changed.
         */
        REQUEST_MODE_CHANGE = "SymbolMatrixInputs.RequestModeChange",

        /**
         * The spin mode has changed (normal, quick, anticipation, etc). Note that this denotes when a mode
         * has successfully been changed. This should not be used to try and change the mode; instead use
         * SymbolMatrixInputs.REQUEST_MODE_CHANGE
         */
        MODE_CHANGED = "SymbolMatrixInputs.ModeChanged",

    }

}