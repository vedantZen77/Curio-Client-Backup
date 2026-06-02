module Zen.Slots {

    /**
     * A SymbolMatrix modifier which lays out each cell in a configurable grid-like
     * configuration.
     */
    export class SymbolMatrixDynamicSymbolSizeGridLayoutModifier extends SymbolMatrixGridLayoutModifier {

        /**
         * The calculator which provides information about dynamic symbol sizes based on the current spin result.
         */
        protected _dynamicSymbolSizeCalculator: Zen.Slots.SymbolMatrixDynamicSymbolSizeGridCalculator;

        /**
         * Initializes this modifier.
         * @param matrix The matrix this modifier will operate on.
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            this._dynamicSymbolSizeCalculator = this._matrix.getCalculator(
                SymbolMatrixCalculatorCategories.DYNAMIC_SYMBOL_SIZE,
                SymbolMatrixDynamicSymbolSizeCalculatorTypes.GRID,
            );
        }

        /**
         * Restores this symbol matrix from the reel strips.
         * @param params The parameters passed by the operation. Nothing needed here.
         */
        protected restoreMatrix( params: any ): void {

            // Get reel set model.
            const model = this._matrix.getModel<SymbolMatrixSymbolGridModel>( SymbolMatrixModelTypes.GRID );

            // Initialize symbol matrix symbols.
            for ( let x = 0; x < this._numberOfReels; x++ ) {
                const symbolHeight = this._dynamicSymbolSizeCalculator.getHeightOfSymbolsInGroupByIndex( x );

                for ( let y = 0; y < this._fullReelLength; y++ ) {

                    // Get cell and cell symbol
                    let cell = this._matrix.getCellAt2d( x, y, true );
                    let symbol = cell.getSymbol();

                    let symbolName = model.getSymbolAt( x, ( -this._matrix.padding.y + y ) );
                    if ( Zen.Utilities.exists( symbolName ) ) {
                        this._matrix.operate( SymbolMatrixOperations.REPLACE_SYMBOL, {
                            cells: [cell],
                            symbols: [symbolName],
                            reelStripIndex: x
                        } );
                    }

                    symbol.transform.position.y = ( y - 1 ) * symbolHeight;
                }
            }
        }

        /**
         * Update the matrix animators' resultant symbols based on the land targets from the spin result.
         * @param params The parameters passed by the operation. Nothing needed here.
         */
        protected updateReelTargets( params: ISymbolMatrixUpdateReelTargetsOperationParams ) {
            const { reelStops, symbolList } = params;
            const groupHeights = this._dynamicSymbolSizeCalculator.getCurrentHeightByGroup();

            // Loop through animators.
            for ( let reelIndex = 0; reelIndex < this._numberOfReels; reelIndex++ ) {

                // Get each animator.
                const animatorName: string = this._modifierConfig.animatorNamePrefix + reelIndex;
                const animator: BaseSymbolMatrixAnimator = this._matrix.getAnimator( animatorName ) as BaseSymbolMatrixAnimator;

                // Skip if we can't find this animator.
                if ( animator === undefined ) {
                    // This used to throw an error. We can't assume every animator will always animate (reel respin features, etc).
                    // Error removed. 2020/7/9 DH
                    continue;
                }

                // Get the spin result and reel set model.
                const reelSet: SymbolMatrixReelSetModel = this._matrix.getModel<SymbolMatrixReelSetModel>( SymbolMatrixModelTypes.REELSET );

                // Determine position for getting resultant symbols.
                const startPosition: number = reelStops[reelIndex];

                // Set the resultant symbols and reel positions on the animator.
                // TODO: This should instead be pulling from the spin result symbol list, not the reel sets.
                animator.resultSymbols = reelSet.getSymbolsAt( reelIndex, startPosition, this._matrix.paddedSize.y );
                animator.resultPosition = reelStops[reelIndex];

                // Pull from the symbol list if one was provided.
                const startIndex = ( reelIndex * this._matrix.size.y );
                const endIndex = ( startIndex + groupHeights[reelIndex] );
                for ( let symbolIndex = startIndex; symbolIndex < endIndex; ++symbolIndex ) {
                    animator.resultSymbols[this._matrix.padding.y + ( symbolIndex - startIndex )] = symbolList[symbolIndex];
                }

                // default the symbol meta data to be empties.
                // Modifiers along the way may use this to add needed data to landing symbols. 
                // I.E. Keeping Jumbos blocks from being split
                animator.resultSymbolMetaData = [];
                for ( const result of animator.resultSymbols ) {
                    animator.resultSymbolMetaData.push( undefined );
                }
            }
        }
    }
}
