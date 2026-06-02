module Zen.Slots {

    /**
     * Parameters for a SHIFT operation.
     */
    export interface ISymbolMatrixShiftOperationParams {

        /**
         * Amount to be shifted.
         */
        deltas: Zen.Vector3[][][];
    }
}