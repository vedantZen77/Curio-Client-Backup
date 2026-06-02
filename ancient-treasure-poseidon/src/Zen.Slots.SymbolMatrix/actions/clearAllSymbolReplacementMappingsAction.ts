module Zen.Slots {

    /**
     * Removes any previous symbol replacement mappings so that all symbols appear
     * as their natural symbol association.
     */
    export class ClearAllSymbolReplacementMappingsAction extends Zen.BaseAction {
        private _matrixName: string;
        private _updateMatrix: boolean;

        /**
         * Creates a ClearAllSymbolReplacementMappingsAction instance.
         * @param matrixName The name of the symbol matrix to impact.
         * @param updateMatrix (Optional) Pass true to also reverse all replacements on the matrix.
         */
        public constructor( matrixName: string, updateMatrix?: boolean ) {
            super();
            this._matrixName = matrixName;
            this._updateMatrix = updateMatrix;
        }

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {
            const matrix = SymbolMatrix.getInstance( this._matrixName );
            const modifier = matrix.getModifier<SymbolMatrixMappedSymbolReplacementModifier>( SymbolMatrixModifierTypes.MAPPED_SYMBOL_REPLACEMENT );

            modifier.clearAllReplacementMappings( this._updateMatrix );

            this.complete();
        }
    }

}
