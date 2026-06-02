module Zen.Slots {

    /**
     * A modifier which swaps newly inserted symbols for alternate symbols when an alternate mapping exists.
     */
    export class SymbolMatrixMappedSymbolReplacementModifier extends BaseSymbolMatrixModifier implements ISymbolMatrixModifier {
        private _cachedOnRestore: ( params: any ) => void;
        private _cachedOnPostShift: ( params: any ) => void;
        private _symbolReplacementsMap: Dictionary<string> = {};

        /**
         * Creates a SymbolMatrixMappedSymbolReplacementModifier instance.
         */
        public constructor() {
            super();

            this._cachedOnRestore = this.onRestore.bind( this );
            this._cachedOnPostShift = this.onPostShift.bind( this );
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix.removeOperationListener( SymbolMatrixOperations.RESTORE_MATRIX, this._cachedOnRestore );
            this._matrix.removeOperationListener( SymbolMatrixOperations.POST_SHIFT, this._cachedOnPostShift );

            this._symbolReplacementsMap = undefined;

            this._cachedOnRestore = undefined;
            this._cachedOnPostShift = undefined;

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModifierTypes.MAPPED_SYMBOL_REPLACEMENT;
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            // Add operation listeners
            this._matrix.addOperationListener( SymbolMatrixOperations.RESTORE_MATRIX, this._cachedOnRestore );
            this._matrix.addOperationListener( SymbolMatrixOperations.POST_SHIFT, this._cachedOnPostShift );
        }

        /**
         * Add any number of new symbol replacement mappings.
         * @param symbolMap Map of symbol names to the names of symbols to replace them with.
         */
        public addReplacementMappings( symbolMap: Dictionary<string> ): void {

            // Add any new mappings, replacing mappings for previously mapped symbols
            for ( let originalSymbol of Object.keys( symbolMap ) ) {
                this._symbolReplacementsMap[originalSymbol] = symbolMap[originalSymbol];
            }
        }

        /**
         * Remove any previously mapped symbol replacements.
         * @param updateMatrix (Optional) Pass true to also reverse all replacements on the matrix.
         */
        public clearAllReplacementMappings( updateMatrix: boolean = false ): void {

            if ( updateMatrix ) {
                this.reverseReplacements( Object.keys( this._symbolReplacementsMap ) );
            }

            this._symbolReplacementsMap = {};
        }

        /**
         * Use the current symbol replacements map to determine an inverse mapping for select
         * symbols and iterate over the entire matrix to revert previously replaced symbols
         * with their original value.
         * @param symbolList Which symbols to reverse (original symbol names, not their replacements).
         */
        public reverseReplacements( symbolList: string[] ): void {
            const originalReplacementsMap = this._symbolReplacementsMap;
            this._symbolReplacementsMap = {};

            // Create an inverse mapping for the symbols requested
            for ( let symbolName of symbolList ) {
                const replacementName = originalReplacementsMap[symbolName];
                this._symbolReplacementsMap[replacementName] = symbolName;
            }

            this.applyReplacementsToMatrix();

            this._symbolReplacementsMap = originalReplacementsMap;
        }

        /**
         * Iterate over the entire matrix and apply the symbol replacement mapping to each cell.
         */
        public applyReplacementsToMatrix(): void {

            // Iterate over the entire matrix, including padding
            for ( let x = 0; x < this._matrix.paddedSize.x; x++ ) {
                for ( let y = 0; y < this._matrix.paddedSize.y; y++ ) {
                    this.updateSymbol( x, y );
                }
            }
        }

        /**
         * Operation: RESTORE_MATRIX
         * @param params The parameters associated with this operation call.
         */
        private onRestore( params: ISymbolMatrixRestoreOperationParams ): void {
            this.applyReplacementsToMatrix();
        }

        /**
         * Operation: POST_SHIFT
         * @param params The parameters associated with this operation call.
         */
        private onPostShift( params: ISymbolMatrixShiftOperationParams ): void {
            const animator = params.animator as SymbolMatrixSpinAnimator;
            const reelIndex = animator.attachedSymbolGroup.groupIndex;

            // Replace the newly introduced symbol when spinning downward
            // TODO: This seems to only support downward spins, but this comes from the Jumbo modifier
            this.updateSymbol( reelIndex, 0 );
        }

        /**
         * Swaps a symbol when an alternate mapping exists.  When swapping occurs, the animation state is maintained.
         * @param x Vis area horizontal position.
         * @param y Vis area vertical position.
         */
        private updateSymbol( x: number, y: number ): void {
            const symbol = this._matrix.getCellAt2d( x, y, true ).getSymbol();

            const replacementSymbol = this._symbolReplacementsMap[symbol.symbolName];

            if ( Utilities.exists( replacementSymbol ) ) {
                const prevAnimationState = symbol.getAnimationState();
                symbol.swap( replacementSymbol );
                symbol.setAnimationState( prevAnimationState );
            }
        }
    }
}
