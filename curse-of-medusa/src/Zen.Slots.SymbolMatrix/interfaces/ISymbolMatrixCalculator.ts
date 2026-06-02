module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixCalculator.
     */
    export interface ISymbolMatrixCalculator extends Zen.IFactoryProduct, Zen.IDestroyable {

        /**
         * The name of this calculator.
         */
        name: string;

        /**
         * Update routine.
         */
        update( deltaTime: number ): void;
    }
}