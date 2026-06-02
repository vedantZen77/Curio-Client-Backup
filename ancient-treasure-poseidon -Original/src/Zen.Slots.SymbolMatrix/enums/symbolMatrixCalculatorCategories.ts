module Zen.Slots {

    /**
     * Default SymbolMatrix calculator categories. Note that these aren't required.  The user can create and define
     * their own calculators for game-specific needs. These are supplied as a convenience and to avoid hard-coded strings.
     */
    export enum SymbolMatrixCalculatorCategories {

        /**
         * Calculators used to calculate delays of cascading symbol animators.
         */
        CASCADING_DELAY = "cascadingDelay"
    }

    /**
     * Default SymbolMatrix cascading delay calculator types. Note that these aren't required.  The user can create and define
     * their own calculators for game-specific needs. These are supplied as a convenience and to avoid hard-coded strings.
     */
    export enum SymbolMatrixCascadingDelayCalculatorTypes {

        /**
         * A cascading delay calculator for grid-based symbol matrices.
         */
        GRID = "symbolMatrixAnimatorGridCascadingDelayCalculator"
    }
}