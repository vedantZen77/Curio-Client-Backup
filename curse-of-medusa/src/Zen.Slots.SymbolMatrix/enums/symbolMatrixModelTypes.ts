module Zen.Slots {

    /**
     * Default SymbolMatrix model types. Note that these aren't required,
     * the user can create and define own models for game-specific needs. These are supplied
     * as a convenience and to avoid hard-coded strings.
     */
    export enum SymbolMatrixModelTypes {

        /**
         * A model that stores reelset information.
         */
        REELSET = "symbolMatrixReelSetModel",

        /**
         * A model that handles offsets to map to a reelset.
         */
        OFFSETS = "symbolMatrixReelOffsetsModel",

        /**
         * A model that tracks user inputs which the symbol matrix or its components
         * might be interested in (quickstop requested, etc)
         */
        MODES = "symbolMatrixSpinModesModel",

        /**
         * A model that is responsible for performing cascading reel data operations.
         */
        CASCADING = "symbolMatrixCascadingModel",

        /**
         * A model that represents the position of symbols.
         */
        GRID = "symbolMatrixSymbolGridModel",

    }

}