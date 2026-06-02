module Zen.Slots {

    /**
     * Enumeration of data keys related to symbols configuration.
     * 
     * Proper use of the following: To retrieve any one of these values, make the following method call... For example:
     *      Zen.DataManager.getValue( Zen.Slots.SymbolsData.SYMBOL_GROUP, "symbolGroup_0" );
     */
    export enum SymbolsData {

        /**
         * A single animator config by name (a {string} passed in the data parameter of the getValue call).
         * Returns @type {Zen.Slots.ISymbolMatrixAnimatorConfig}. "undefined" if not found.
         */
        ANIMATOR_CONFIG = "SymbolsData.AnimatorConfig",

        /**
         * A single configured symbol group by name (a {string} passed in the data parameter of the getValue call). 
         * Returns @type {Zen.Slots.SymbolGroup}. If, for some reason, more than one group exists with the same name,
         * only the first is returned. If a group with the provided name is not found, an error is thrown.
         */
        SYMBOL_GROUP = "SymbolsData.SymbolGroup",

        /**
         * An array of all configured symbol groups. Returns @type {Zen.Slots.SymbolGroup[]}
         */
        SYMBOL_GROUPS = "SymbolsData.SymbolGroups",

        /**
         * An array of configured symbol matrix names.
         */
        SYMBOL_MATRICES = "SymbolsData.SymbolMatrices",

        /**
         * A 2D array of the contents of the provided symbol matrix, with or without padding contents.
         * May optionally include an IMatrixContentRequest param.
         */
        MATRIX_CONTENTS_2D = "SymbolsData.MatrixContents2D",

        /**
         * A single configured timings config by mode (a {string} passed in the data parameter of the getValue call, 
         * such as "default", "quick" or "anticipation"). 
         * Returns @type {Zen.Slots.SymbolMatrixModeTimingConfig}
         */
        TIMINGS = "SymbolsData.Timings",

        /**
         * Gets a lookup table of clock timings by mode->phase->timings[].
         * Returns @type {Zen.Dictionary<Zen.Dictionary<number[]>>}.
         */
        CLOCK_TIMINGS = "SymbolsData.ClockTimings",

        /**
         * True if the user requested a quick stop during a round.
         */
        QUICK_STOP_REQUESTED = "SymbolsData.QuickStopRequested",

        /**
         * The timestamp of when a spin has started. Used to calculate spin times.
         */
        SPIN_START_TIMESTAMP = "SymbolsData.SpinStartTimestamp",
    }

    /**
     * Describes the shape of the data sent with a request for Zen.Slots.SymbolsData.MATRIX_CONTENTS.
     */
    export interface IMatrixContentRequest {

        /**
         * The name of the symbol matrix to provide data for.
         * DEFAULT: "symbolMatrix"
         */
        symbolMatrixName: string;

        /**
         * Whether to include the padding contents in the provided data.
         * DEFAULT: false
         */
        includePadding: boolean;
    }
}