module Zen.Slots {

    /**
     * Parameters for a PRE_SHIFT, SHIFT, or POST_SHIFT operation.
     */
    export interface ISymbolMatrixShiftOperationParams {

        /**
         * The group index to be shifted. Typically corresponds to a column for
         * vertically spinning reels, or a row for horizontally spinning reels.
         */
        index: number;

        /**
         * Amount to be shifted.
         */
        delta: Zen.Vector3;

        /**
         * A reference to the animator which invoked this operation.
         */
        animator: ISymbolMatrixAnimator;
    }
}