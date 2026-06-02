module Zen.Slots {

    /**
     * The ISymbolMatrixOperable allows for responding to an operation invoked by
     * the SymbolMatrix.
     */
    export interface ISymbolMatrixOperable {

        /**
         * The operations this type is capable of performing.
         */
        readonly capabilities: string[];

        /**
         * Performs an operation.
         * @param operation 
         * @param params 
         */
        operate( operation: string, params: any ): void;
    }

}