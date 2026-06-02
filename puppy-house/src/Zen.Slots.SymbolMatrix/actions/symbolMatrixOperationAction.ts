module Zen.Slots {

    /**
     * Parameters for a SymbolMatrixOperation action.
     */
    interface ISymbolMatrixOperationActionParams<T> {
        /**
         * The name of the symbol matrix to operate on.
         */
        matrixName: string;

        /**
         * The operation to perform.
         */
        operation: Zen.Slots.SymbolMatrixOperations;

        /**
         * The optional symbol matrix operation parameters.
         */
        params?: T | undefined;
    }

    /**
     * Performs a Symbol Matrix operation.
     */
    export class SymbolMatrixOperationAction<T extends any> extends BaseAction {
        private _params: ISymbolMatrixOperationActionParams<T>;

        /**
         * Creates a new instance of this action.
         * @param params Action parameters (matrixName, operation, params?)
         */
        public constructor( params: ISymbolMatrixOperationActionParams<T> ) {
            super();
            this._params = params;
        }

        /**
         * Destructor.
         */
        public destroy(): void {
            this._params = undefined;
            super.destroy();
        }

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {
            const { matrixName, operation, params } = this._params;

            // Get reference to symbol matrix by name
            const matrix = SymbolMatrix.getInstance( matrixName );

            // Perform symbol matrix operation
            matrix.operate( operation, params );

            // Immediately complete
            this.complete();
        }
    }
}
