module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixModel.
     */
    export interface ISymbolMatrixModel extends Zen.IFactoryProduct, Zen.IDestroyable {

        /**
         * The name of this model.
         */
        name: string;

        /**
         * Initializes this model.
         * @param matrix
         */
        initialize( matrix: ISymbolMatrix ): void;
    }

}