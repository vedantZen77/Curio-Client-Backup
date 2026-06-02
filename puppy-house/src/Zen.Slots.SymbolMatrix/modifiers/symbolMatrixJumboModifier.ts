module Zen.Slots {

    /**
     * Configuration for a SymbolMatrixJumboModifier. 
     */
    interface ISymbolMatrixJumboModifierConfig extends IBaseSymbolMatrixModifierConfig {

        /**
         * The animation state name prefix used in animation state names (ex "Sym_")
         */
        animationStateNamePrefix: string;

        /**
         * Symbol name used for empty symbols (ex "Empty");
         */
        emptySymbolName: string;

        /**
         * If set to false, symbols `isActive` flag will be set to false during spinning, non-result symbols,
         * which may serve as an optimization for games that do not require animations during spins.
         */
        symbolActiveDuringSpin: boolean;

        /**
         * The configured shape definitions.
         */
        shapes: Zen.Dictionary<IJumboGridShape[]>;
    }

    /**
     * A modifier which will display symbols as jumbos.
     */
    export class SymbolMatrixJumboModifier extends BaseSymbolMatrixModifier implements ISymbolMatrixModifier {
        private _config: ISymbolMatrixJumboModifierConfig;
        private _symbolGrid: SymbolMatrixSymbolGridModel;
        private _jumboGrids: JumboGrid[] = [];

        /**
         * The current shapes by name to resolve to as defined in config.
         */
        public currentShapes: string = "default";

        /**
         * Creates a SymbolMatrixJumboModifier instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix.removeOperationListener( SymbolMatrixOperations.RESTORE_MATRIX, this.onRestore.bind( this ) );
            this._matrix.removeOperationListener( SymbolMatrixOperations.POST_SHIFT, this.onPostShift.bind( this ) );

            this._jumboGrids.length = 0;
            this._jumboGrids = undefined;
            this._config = undefined;
            this._symbolGrid = undefined;

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModifierTypes.JUMBO;
        }

        /**
         * Returns the jumbo grids attached to this modifier.
         */
        public get jumboGrids(): JumboGrid[] {
            return this._jumboGrids;
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );
            this._config = this._modifierConfig as ISymbolMatrixJumboModifierConfig;

            // Add operation listeners
            this._matrix.addOperationListener( SymbolMatrixOperations.RESTORE_MATRIX, this.onRestore.bind( this ) );
            this._matrix.addOperationListener( SymbolMatrixOperations.POST_SHIFT, this.onPostShift.bind( this ) );

            // Get dependencies
            this._symbolGrid = this._matrix.getModel<SymbolMatrixSymbolGridModel>( SymbolMatrixModelTypes.GRID );
        }

        /**
         * Operation: RESTORE_MATRIX
         */
        private onRestore( params: ISymbolMatrixRestoreOperationParams ): void {
            this._jumboGrids = [];

            // Create grids
            for ( let i = 0; i < this._matrix.paddedSize.x; i++ ) {

                // Create jumbo grid
                const grid = new JumboGrid( {
                    width: this._symbolGrid.size.x,
                    height: this._symbolGrid.size.y,
                    reverseRoot: true
                } );

                // Sync grid
                for ( let x = 0; x < grid.width; x++ ) {
                    grid.sync( x, this._symbolGrid.getReelSymbols( x ) );
                }

                // Initially partition grid to vis area
                grid.clearSplits();
                grid.createHorizontalSplit( this._symbolGrid.visAreaIndex );
                grid.createHorizontalSplit( this._symbolGrid.visAreaIndex + this._matrix.size.y );
                grid.createPartitionsFromSplits();

                // Save grid
                this._jumboGrids.push( grid );

            }

            // Initial symbols
            for ( let x = 0; x < this._matrix.paddedSize.x; x++ ) {
                this._jumboGrids[x].findShapes( this._config.shapes[this.currentShapes] );
                for ( let y = 0; y < this._matrix.paddedSize.y; y++ ) {
                    this.updateSymbol( x, y, y + this._symbolGrid.resolutionIndex, this._jumboGrids[x] );
                }
            }
        }

        /**
         * Operation: POST_SHIFT
         * @param params The parameters associated with this operation call.
         */
        private onPostShift( params: ISymbolMatrixShiftOperationParams ): void {
            const animator = params.animator as SymbolMatrixSpinAnimator;
            const reelIndex = animator.attachedSymbolGroup.groupIndex;

            // Get jumbo grids
            const reelJumboGrid = this._jumboGrids[reelIndex];

            // Sync from symbol grid
            for ( let x = 0; x < this._jumboGrids[reelIndex].width; x++ ) {
                this._jumboGrids[reelIndex].setReelSymbols( x, this._symbolGrid.getReelSymbols( x ) );
            }

            // Partition grid. If stopping, the jumbo grid will be partitioned to the vis area relative
            // to the numShiftsUntilStop. If not stopping, will move all horizontal splits downwards. 
            if ( animator.isStopping ) {
                const topPartition = this._symbolGrid.visAreaIndex - animator.numShiftsUntilStop;
                const bottomPartition = topPartition + this._matrix.size.y;
                reelJumboGrid.clearSplits();
                reelJumboGrid.createHorizontalSplit( topPartition );
                reelJumboGrid.createHorizontalSplit( bottomPartition );
            } else {
                reelJumboGrid.moveHorizontalSplits( 1 );
            }

            // Partition from splits
            reelJumboGrid.createPartitionsFromSplits();

            // Find shapes
            // TODO Optimization: Only find shape at the update index
            reelJumboGrid.findShapes( this._config.shapes[this.currentShapes] );

            // Update incoming symbol
            const constraint = this._symbolGrid.getReelSyncedTo( reelIndex );

            // Calculate how many iterations the view is behind the model
            const dataShiftCount = this._symbolGrid.numShifts[reelIndex];
            const viewShiftCount = animator.numShifts;
            const lag = dataShiftCount - viewShiftCount;

            // Update symbol at resolution index
            this.updateSymbol( reelIndex, 0, this._symbolGrid.resolutionIndex + lag, this._jumboGrids[constraint], !animator.isStopping );
        }

        /**
         * Updates a symbol.
         * @param x         Vis area horizontal position.
         * @param y         Vis area vertical position.
         * @param gridY     Jumbo grid vertical position.
         * @param grid      Jumbo grid to query.
         */
        private updateSymbol( x: number, y: number, gridY: number, grid: JumboGrid, isSpinning: boolean = false ): void {
            const symbol = this._matrix.getCellAt2d( x, y, true ).getSymbol();
            const gridX = x;

            // Detect case where the view is out of sync further steps than the symbol grid's height.
            if ( gridY >= grid.height - 1 ) {
                zenDiagnostics.warn( "Attempted to retrieve cell out of bounds." );
                return;
            }

            // Get jumbo info at cell
            const jumboInfo = grid.getCellInfo( gridX, gridY );

            // Only set symbols on jumbo roots or non-jumbos, ignoring jumbo children
            if ( jumboInfo.isRoot || !jumboInfo.isChild ) {
                symbol.swap( jumboInfo.symbol );
                symbol.isVisible = true;
                symbol.isActive = true;

            } else if ( jumboInfo.isChild ) {
                symbol.swap( this._config.emptySymbolName );
                symbol.isVisible = false;
                symbol.isActive = false;
            }

            // Initialize metadata
            if ( !symbol.symbolMetaData ) {
                symbol.symbolMetaData = {};
            }

            // Set animation state
            if ( jumboInfo.isRoot ) {
                const animationStateName = this.getAnimationStateName( jumboInfo.width, jumboInfo.height );
                symbol.setAnimationState( animationStateName );
                symbol.symbolMetaData.animationState = animationStateName;
            } else if ( !jumboInfo.isChild ) {
                const animationStateName = this.getAnimationStateName( 1, 1 );
                symbol.setAnimationState( animationStateName );
                symbol.symbolMetaData.animationState = animationStateName;
            }

            // Don't update symbols that are spinning as an optimization
            if ( isSpinning ) {
                symbol.isActive = this._config.symbolActiveDuringSpin;
            }
        }

        /**
         * Returns the symbol name, using its width and height and the symbol prefix as input.
         * For example, if the configured symbol prefix is "Sym_", the width is 5, and the height is 3,
         * the returned symbol name will be "Sym_5x3"
         * @param symbolWidth 
         * @param symbolHeight 
         */
        private getAnimationStateName( symbolWidth: number, symbolHeight: number ): string {
            return this._config.animationStateNamePrefix + symbolWidth + "x" + symbolHeight;
        }
    }
}
