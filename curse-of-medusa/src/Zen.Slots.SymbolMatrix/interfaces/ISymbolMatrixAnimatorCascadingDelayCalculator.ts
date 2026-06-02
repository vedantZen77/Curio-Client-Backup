module Zen.Slots {

    /** The public interface for a SymbolMatrixAnimatorCascadingDelayCalculator. */
    export interface ISymbolMatrixAnimatorCascadingDelayCalculator extends Zen.IFactoryProduct, Zen.IDestroyable, ISymbolMatrixCalculator {

        /** The name of this cascading delay calculator. */
        readonly name: string;

        /**
         * Calculates the delay for each symbol matrix cell.
         * @param cells The cells to calculate the delays for.
         * @param timing The timing config to use.
         * @returns The delays for each cell.
         */
        calculateDelays( cells: ISymbolMatrixCell[], phase: string ): number[];
    }
}