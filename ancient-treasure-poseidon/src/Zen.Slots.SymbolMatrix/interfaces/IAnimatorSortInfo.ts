module Zen.Slots {

    /**
     * An interface to be used for animator sorting used by the projector.
     */
    export interface IAnimatorSortInfo {

        /**
         * The instance of the animator to be sorted.
         */
        animatorInst: ISymbolMatrixAnimator;
        
        /**
         * The sort criteria to be used. This should match the sort criteria of the
         * type expected by the projector using it.
         */
        criteria: any;
    }
}