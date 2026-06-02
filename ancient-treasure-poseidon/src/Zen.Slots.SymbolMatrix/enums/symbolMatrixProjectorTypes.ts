module Zen {

    /**
     * Default projector types available to a SymbolMatrix. Note that these aren't required,
     * the user can set their own modes for game-specific needs. These are supplied
     * as a convenience and to avoid hard-coded strings.
     */
    export enum SymbolMatrixProjectorTypes {

        /**
         * A projector that allows for grid/cartesian coordinates and lookups.
         */
        GRID = "symbolMatrixGridProjector",

    }

}