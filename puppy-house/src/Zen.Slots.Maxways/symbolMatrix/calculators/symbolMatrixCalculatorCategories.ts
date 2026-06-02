module Zen.Slots {

    /**
     * Default SymbolMatrix calculator categories. Note that these aren't required.  The user can create and define
     * their own calculators for game-specific needs. These are supplied as a convenience and to avoid hard-coded strings.
     */
    export enum SymbolMatrixCalculatorCategories {

        /**
         * Calculators used to calculate data related to symbol group sizes in games where the group sizes can
         * change dynamically between separate spins and between separate groups.
         */
        DYNAMIC_SYMBOL_SIZE = "Zen.Slots.SymbolMatrixCalculatorCategories.DYNAMIC_SYMBOL_SIZE"
    }

    /**
     * Default SymbolMatrix dynamic symbol size calculator types. Note that these aren't required.  The user can create and define
     * their own calculators for game-specific needs. These are supplied as a convenience and to avoid hard-coded strings.
     */
    export enum SymbolMatrixDynamicSymbolSizeCalculatorTypes {

        /**
         * A cascading delay calculator for grid-based symbol matrices.
         */
        GRID = "Zen.Slots.SymbolMatrixDynamicSymbolSizeCalculatorTypes.GRID",
    }
}