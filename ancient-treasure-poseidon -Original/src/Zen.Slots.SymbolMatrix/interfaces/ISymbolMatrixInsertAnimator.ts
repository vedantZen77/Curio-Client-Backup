module Zen.Slots {

    /**
     * The public interface for a symbol matrix insert animator.
     */
    export interface ISymbolMatrixInsertAnimator extends ISymbolMatrixAnimator {

        /**
         * The resulting symbol names that should be shown when this animator completes.
         */
        resultSymbols: string[];

        /**
         * Attaches cells to this animator. Attached cells will be controlled by this animator
         * throughout the duration of its lifetime.
         * @param symbolGroup   The indices to the cells to attach and control.
         */
        attachSymbolGroup( symbolGroup: SymbolGroup ): void;
    }
}