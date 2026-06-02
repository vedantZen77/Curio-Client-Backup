module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixModifier.
     */
    export interface ISymbolMatrixModifier extends Zen.IFactoryProduct, Zen.IDestroyable {

        /**
         * The name of this modifier.
         */
        readonly name: string;

        /**
         * Initializes this modifier.
         * @param matrix
         */
        initialize( matrix: ISymbolMatrix ): void;

        /**
         * Modifier update routine.
         * @param deltaTime 
         */
        update( deltaTime: number ): void;

    }

}