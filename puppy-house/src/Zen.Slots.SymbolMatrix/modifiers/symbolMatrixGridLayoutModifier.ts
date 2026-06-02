module Zen.Slots {

    /**
     * Configuration interface for a SymbolMatrixGridLayoutModifier.
     */
    interface ISymbolMatrixGridLayoutModifierConfig extends IBaseSymbolMatrixModifierConfig {

        /**
         * The spacing to be applied when laying out the cells as a grid.
         */
        spacing: Zen.Vector3;

        /**
         * The string name prefix which each animator in this grid will use. The suffix will be the animator number.
         * DEFAULT: "Animator_"
         */
        animatorNamePrefix: string;

        /**
         * Whether this grid's animators are laid out horizontally.
         * DEFAULT: false
         */
        isHorizontal: boolean;
    }

    /**
     * A SymbolMatrix modifier which lays out each cell in a configurable grid-like
     * configuration.
     */
    export class SymbolMatrixGridLayoutModifier extends BaseSymbolMatrixModifier implements ISymbolMatrixModifier {

        /**
         * The padding of the matrix in the dimension relevant to this modifier.
         */
        protected _reelPadding: number;

        /**
         * The full length of each reel in the owning matrix, including padding.
         */
        protected _fullReelLength: number;

        /**
         * The number of reels in the owning matrix based on the dimension relevant to this modifier.
         */
        protected _numberOfReels: number;

        /**
         * Casted config.
         */
        protected _modifierConfig: ISymbolMatrixGridLayoutModifierConfig;

        /**
         * Creates a SymbolMatrixGridLayoutModifier instance.
         */
        public constructor() {
            super();
        }

        /**
         * Applies factory product params.
         * @param params The parameters to apply to this product.
         */
        public applyParams( params: any ): void {
            super.applyParams( params );

            // Ensure config fields have a value.
            this._modifierConfig.animatorNamePrefix = ( this._modifierConfig.animatorNamePrefix ?? "Animator_" );
            this._modifierConfig.isHorizontal = ( this._modifierConfig.isHorizontal ?? false );
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix.removeOperationListener( SymbolMatrixOperations.LAYOUT, this.layout.bind( this ) );
            this._matrix.removeOperationListener( SymbolMatrixOperations.UPDATE_REEL_TARGETS, this.updateReelTargets.bind( this ) );
            this._matrix.removeOperationListener( SymbolMatrixOperations.RESTORE_MATRIX, this.restoreMatrix.bind( this ) );

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModifierTypes.GRID_LAYOUT;
        }

        /**
         * Gets the configured spacing to be applied when laying out the matrix grid.
         */
        public get spacing(): Zen.Vector3 {
            return this._modifierConfig.spacing;
        }

        /**
         * Initializes this modifier.
         * @param matrix The matrix this modifier will operate on.
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            // Add operation listeners
            this._matrix.addOperationListener( SymbolMatrixOperations.LAYOUT, this.layout.bind( this ) );
            this._matrix.addOperationListener( SymbolMatrixOperations.UPDATE_REEL_TARGETS, this.updateReelTargets.bind( this ) );
            this._matrix.addOperationListener( SymbolMatrixOperations.RESTORE_MATRIX, this.restoreMatrix.bind( this ) );

            // Determine reel sizing variables based on reel orientation.
            if ( this._modifierConfig.isHorizontal ) {
                this._reelPadding = this._matrix.padding.x;
                this._fullReelLength = this._matrix.paddedSize.x;
                this._numberOfReels = this._matrix.size.y;
            } else {
                this._reelPadding = this._matrix.padding.y;
                this._fullReelLength = this._matrix.paddedSize.y;
                this._numberOfReels = this._matrix.size.x;
            }
        }

        /**
         * Update the matrix animators' resultant symbols based on the land targets from the spin result.
         * @param params The parameters passed by the operation. Nothing needed here.
         */
        protected updateReelTargets( params: ISymbolMatrixUpdateReelTargetsOperationParams ) {
            const { reelStops, symbolList } = params;

            // Loop through animators.
            for ( let i = 0; i < this._numberOfReels; i++ ) {

                // Get each animator.
                const animatorName: string = ( params.animatorNamePrefix ?? this._modifierConfig.animatorNamePrefix ) + i;

                const animator: BaseSymbolMatrixAnimator = this._matrix.getAnimator( animatorName ) as BaseSymbolMatrixAnimator;

                // Skip if we can't find this animator.
                if ( animator === undefined ) {
                    continue;
                }

                const reelSet: SymbolMatrixReelSetModel = this._matrix.getModel<SymbolMatrixReelSetModel>( SymbolMatrixModelTypes.REELSET );
                const startPosition: number = reelStops[i];

                // Build result symbols from the reel strip at the derived stop position.
                const reelStripSymbols: string[] = reelSet.getSymbolsAt( i, startPosition, this._matrix.size.y );

                if ( symbolList !== undefined && symbolList.length > 0 ) {
                    // The server's symbolList is a sparse Maxways grid (contains nulls for
                    // merged/empty cells). We compact the column into a dense sequence of valid
                    // symbols and overwrite the visible portion of the physical reel array.
                    // Any remaining overscan/bounce slots keep their original physical reel strip
                    // values, so the bounce animation always uses natural tape symbols regardless
                    // of spin type (Buy Feature, normal base game, or free spins).
                    const stride: number = Math.floor( symbolList.length / this._numberOfReels );
                    const serverColRaw: string[] = symbolList.slice( i * stride, ( i + 1 ) * stride );
                    const validSymbols: string[] = serverColRaw.filter( ( sym ) => Zen.Utilities.exists( sym ) );

                    for ( let j = 0; j < validSymbols.length && j < reelStripSymbols.length; j++ ) {
                        reelStripSymbols[j] = validSymbols[j];
                    }
                }

                animator.resultSymbols = reelStripSymbols;
                animator.resultPosition = reelStops[i];

                // Default the symbol meta data to be empties.
                // Modifiers along the way may use this to add needed data to landing symbols.
                // I.E. Keeping Jumbos blocks from being split
                animator.resultSymbolMetaData = [];
                for ( const result of animator.resultSymbols ) {
                    animator.resultSymbolMetaData.push( undefined );
                }
            }
        }

        /**
         * Performs this modifiers layout operation.
         * @param params The parameters passed by the operation. Nothing needed here.
         */
        protected layout( params: ISymbolMatrixLayoutOperationParams ): void {
            const m = this._matrix;

            for ( let x = 0; x < m.paddedSize.x; x++ ) {
                for ( let y = 0; y < m.paddedSize.y; y++ ) {
                    for ( let z = 0; z < m.size.z; z++ ) {

                        // Get cell at current position
                        let cell = m.getCellAt3d( x, y, z, true );

                        // Set position
                        cell.position = new Vector3( 0, 0, 0 );
                        cell.position.x = cell.size.x * ( x - m.padding.x );
                        cell.position.y = cell.size.y * ( y - m.padding.y );

                        // Apply spacing
                        cell.position.x += this._modifierConfig.spacing.x * x;
                        cell.position.y += this._modifierConfig.spacing.y * y;

                        // Constrain symbol to cell position
                        let symbol = cell.getSymbol();
                        symbol.transform.position.copyFrom( cell.position );
                    }
                }
            }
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
                for ( let y = 0; y < this._fullReelLength; y++ ) {

                    // Get cell and cell symbol
                    let cell = this._matrix.getCellAt2d( x, y, true );
                    let symbol = cell.getSymbol();

                    let symbolName = model.getSymbolAt( x, ( -this._matrix.padding.y + y ) );
                    if ( Zen.Utilities.exists( symbolName ) ) {
                        symbol.swap( symbolName );
                    }

                    // REMOVED: Should no longer be necessary
                    // symbol.setAnimationState( "Sym_1x1" );
                }
            }
        }
    }
}
