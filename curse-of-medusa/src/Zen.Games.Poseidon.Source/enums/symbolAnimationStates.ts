module Game {

    /**
     * Game-specific animation states for symbols.
     */
    export enum SymbolAnimationStates {

        /**
         * The animation state symbols should be set to when placed into the bonus matrix.
         */
        BONUS_MATRIX_HEIGHT = "Height4",

        /**
         * The animation state the retrigger symbols are set to once enough have landed.
         */
        RETRIGGER = "retrigger"
    }
}