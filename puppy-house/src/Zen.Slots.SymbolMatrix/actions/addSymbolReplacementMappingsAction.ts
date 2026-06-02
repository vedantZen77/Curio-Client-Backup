module Zen.Slots {

    /**
     * Adds one or more symbol replacement mappings so that as symbols are
     * introduced during spinning they associate with an alternative graphic
     * (for example a free spin variant of the same mathematical symbol).
     */
    export class AddSymbolReplacementMappingsAction extends Zen.BaseAction {
        private _matrixName: string;
        private _symbolMap: Dictionary<string>;

        /**
         * Creates a AddSymbolReplacementMappingsAction instance.
         * @param matrixName The name of the symbol matrix to impact.
         * @param symbolMap Map of symbol names to the names of symbols to replace them with.
         */
        public constructor( matrixName: string, symbolMap: Dictionary<string> ) {
            super();
            this._matrixName = matrixName;
            this._symbolMap = symbolMap;
        }

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {
            const matrix = SymbolMatrix.getInstance( this._matrixName );
            const modifier = matrix.getModifier<SymbolMatrixMappedSymbolReplacementModifier>( SymbolMatrixModifierTypes.MAPPED_SYMBOL_REPLACEMENT );

            modifier.addReplacementMappings( this._symbolMap );

            this.complete();
        }
    }

}
