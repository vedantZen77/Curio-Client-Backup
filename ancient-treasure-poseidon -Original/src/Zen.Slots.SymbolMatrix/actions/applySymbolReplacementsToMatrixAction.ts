module Zen.Slots {

    /**
     * Immediately updates the entire matrix using the current symbol replacement mappings.
     */
    export class ApplySymbolReplacementsToMatrixAction extends Zen.BaseAction {
        private _matrixName: string;

        /**
         * Creates a ApplySymbolReplacementsToMatrixAction instance.
         * @param matrixName The name of the symbol matrix to impact.
         */
        public constructor( matrixName: string ) {
            super();
            this._matrixName = matrixName;
        }

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {
            const matrix = SymbolMatrix.getInstance( this._matrixName );
            const modifier = matrix.getModifier<SymbolMatrixMappedSymbolReplacementModifier>( SymbolMatrixModifierTypes.MAPPED_SYMBOL_REPLACEMENT );

            modifier.applyReplacementsToMatrix();

            this.complete();
        }
    }

}
