
module Zen.Slots {

    /**
     * Configured parameters for this model.
     */
    interface ISymbolMatrixSymbolGridModelParams {

        /**
         * The size of the result buffer, which will be the same size as the vis area. This is how much buffer
         * space is required to derive the symbol results that will eventually land in the vis area.
         */
        resultBufferSize: number;

        /**
         * The max symbol size should be set to the maximum size a symbol can be, which will be used
         * primarily to determine the amount of padding buffer area which will be used to ensure any
         * jumbo-sized symbols will never be overwritten once resolved. This value will often be the size of the
         * vis area, but does not necessarily need to for games which may have symbols both smaller
         * or larger that will fit in the vis area.
         */
        resolutionBufferSize: number;
    }

    /**
     * Symbol data.
     */
    interface ICell {

        /**
         * Horizontal position (column index)
         */
        x: number;

        /**
         * Vertical position (row index)
         */
        y: number;

        /**
         * Symbol name.
         */
        symbol: string;
    }

    /**
     * A SymbolMatrix model that maintains state of the vis area and its configured extended padding, allowing us
     * to track and maintain more symbols than are available in the SymbolMatrix's vis area. Functionality is 
     * also exposed that allows for multiple reels to be synched.
     */
    export class SymbolMatrixSymbolGridModel extends BaseSymbolMatrixModel implements ISymbolMatrixModel {
        private _reelSet: SymbolMatrixReelSetModel;
        private _cells: ICell[][] = [];
        private _syncEntries: ISymbolMatrixReelSyncEntry[] = [];

        /**
         * @see ISymbolMatrixSymbolGridModelParams
         */
        private _resultBufferSize: number;

        /**
         * @see ISymbolMatrixSymbolGridModelParams
         */
        private _resolutionBufferSize: number;

        /**
         * The insertion index is where inserted symbols will originate from. This index is the closest
         * location to the vis area where we may begin inserting symbols while guaranteeing no previous
         * stacked symbols will be overwritten. 
         */
        private _insertionIndex: number;

        /**
         * The index where symbols will be updated/resolved. This is always 1 above or 1 below the vis area. This
         * index may be queried by modifiers to determine at which index a cell should be updated on shift. Any symbol 
         * can be assumed to be finalized and resolved when reaching this index position.
         */
        private _resolutionIndex: number;

        /**
         * The index which denotes where the vis area begins. This value may be used to offset indices to
         * derive an index relative to the vis area.
         */
        private _visAreaIndex: number;

        /**
         * Returns the number of shifts required in order to result in a seamless stop.
         */
        private _numShiftsRequired: number;

        /**
         * Grid size.
         */
        private _size: Zen.Vector3 = Zen.Vector3.zero;

        /**
         * Shift counter per reel.
         */
        private _numShifts: number[] = [];

        /**
         * Creates a SymbolMatrixSymbolGridModel instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._size.destroy();

            this._cells.length = 0;
            this._syncEntries.length = 0;

            this._cells = undefined;
            this._reelSet = undefined;
            this._syncEntries = undefined;
            this._size = undefined;

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModelTypes.GRID;
        }

        /**
         * Returns the size of this grid.
         */
        public get size(): Vector3 {
            return this._size;
        }

        /**
         * Returns the insertion index.
         */
        public get insertionIndex(): number {
            return this._insertionIndex;
        }

        /**
         * Returns the resolution index.
         */
        public get resolutionIndex(): number {
            return this._resolutionIndex;
        }

        /**
         * Returns the vis area index.
         */
        public get visAreaIndex(): number {
            return this._visAreaIndex;
        }

        /**
         * Returns the number of shifts required in order to result in a seamless stop.
         */
        public get numShiftsRequired(): number {
            return this._numShiftsRequired;
        }

        /**
         * Counts the number of shifts that occur per a reel. These counts are reset by
         * calling reset().
         */
        public get numShifts(): number[] {
            return this._numShifts;
        }

        /**
         * Applies parameters to this factory product.
         * @param params The parameters to populate this instance from.
         */
        public applyParams( params: SymbolMatrixModelConfig & ISymbolMatrixSymbolGridModelParams ): void {
            super.applyParams( params );

            this._resultBufferSize = params.resultBufferSize;
            this._resolutionBufferSize = params.resolutionBufferSize;
        }

        /**
         * Initializes this model.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            // Get dependencies 
            this._dataProvider = this._matrix.getModelDataProvider( this._config.dataProvider );
            this._reelSet = this._matrix.getModel( SymbolMatrixModelTypes.REELSET );

            // Add operation listeners
            this._matrix.addOperationListener( SymbolMatrixOperations.RESTORE_MATRIX, this.onRestore.bind( this ) );
            this._matrix.addOperationListener( SymbolMatrixOperations.SHIFT, this.onShift.bind( this ) );
            this._matrix.addOperationListener( SymbolMatrixOperations.INSERT_RESULT, this.onInsertResult.bind( this ) );
            this._matrix.addOperationListener( SymbolMatrixOperations.SYNC_REELS, this.onSync.bind( this ) );
            this._matrix.addOperationListener( SymbolMatrixOperations.RESET_STATES, this.onReset.bind( this ) );

            // Derive indices
            this._insertionIndex = this._resultBufferSize - 1;
            this._visAreaIndex = this._resultBufferSize + this._resolutionBufferSize;
            this._resolutionIndex = this._visAreaIndex - 1;
            this._numShiftsRequired = this._visAreaIndex - ( this._resultBufferSize - this._matrix.size.y );

            // Derive grid size
            this._size = new Zen.Vector3(
                this._matrix.paddedSize.x,
                this._matrix.size.y + ( this._resultBufferSize * 2 ) + ( this._resolutionBufferSize * 2 ),
                1
            );
        }

        /**
         * Gets a symbol at the passed position.
         * @param reelIndex The reel index.
         * @param reelPosition The position within the reel.
         */
        public getSymbolAt( reelIndex: number, reelPosition: number ): string {
            return this._cells[reelIndex][reelPosition + this._visAreaIndex].symbol;
        }

        /**
         * Gets all symbols on a reel.
         */
        public getReelSymbols( reelIndex: number ): string[] {
            const output: string[] = [];
            for ( let y = 0; y < this._size.y; y++ ) {
                output.push( this._cells[reelIndex][y].symbol );
            }
            return output;
        }

        /**
         * Returns the reel index that the inputted reel index is synced to, if any. If none, will
         * return the inputted reel index.
         * @param reelIndex 
         */
        public getReelSyncedTo( reelIndex: number ): number {
            for ( const syncEntry of this._syncEntries ) {
                if ( syncEntry.reelIndex === reelIndex ) {
                    return syncEntry.reelIndexToSyncTo;
                }
            }
            return reelIndex;
        }

        /**
         * Refreshes the symbols within the buffer areas. This is useful when you swap reelsets and want the symbols 
         * outside of the vis area to be refreshed using the new reelset.
         * @param updateResolutionBuffer If set to true, the non-destructive symbols (resolution->visarea) will also be updated.
         */
        public refreshBufferSymbols( updateResolutionBuffer: boolean = false ) {
            const bufferIndex = updateResolutionBuffer ? this._resolutionIndex : this._insertionIndex;

            for ( let x = 0; x < this._size.x; x++ ) {
                for ( let y = 0; y <= bufferIndex; y++ ) {
                    const position = this._cells[x][y].y;
                    const symbol = this._reelSet.getSymbolAt( x, position );
                    this._cells[x][y].symbol = symbol;
                }
            }
        }

        /**
         * Operation: RESTORE_MATRIX
         * @param params The parameters associated with this operation call.
         */
        private onRestore( params: ISymbolMatrixRestoreOperationParams ) {
            const { reelStops, symbolList, updateResolutionBuffer } = params;

            // Set symbols from reel set
            for ( let x = 0; x < this._size.x; x++ ) {
                this._cells[x] = [];
                for ( let y = 0; y < this._size.y; y++ ) {
                    const reelStripIndex: number = reelStops[x] + y - this._visAreaIndex;
                    const symbol = this._reelSet.getSymbolAt( x, reelStripIndex );

                    if ( symbol === undefined ) {
                        throw new Error( `Symbol at [${x},${reelStripIndex}] from the current reelset is undefined. Check that the reelsets are configured correctly.` );
                    }

                    this._cells[x][y] = { x, y: reelStripIndex, symbol };
                }
            }

            // If symbolList passed, also set those symbols in the vis area, effectively replacing the symbols
            // that were pulled from the reelset
            if ( symbolList !== undefined ) {
                const maxIndex = ( this._matrix.size.x * this._matrix.size.y );
                for ( let i = 0; i < maxIndex; i++ ) {
                    if ( !Zen.Utilities.exists( symbolList[i] ) ) {
                        continue;
                    }

                    const col: number = Math.floor( i / this._matrix.size.y );
                    const row: number = Math.floor( i % this._matrix.size.y ) + this._visAreaIndex;

                    this._cells[col][row].symbol = symbolList[i];
                }
            }

            // Sync
            for ( let i = 0; i < this.size.x; i++ ) {
                this.sync( i, updateResolutionBuffer );
            }
        }

        /**
         * OPERATION: RESET_STATES. Resets the model into an initial state, should be called before any new spin.
         */
        private onReset(): void {
            for ( let x = 0; x < this.size.x; x++ ) {
                this.numShifts[x] = 0;
            }
        }

        /**
         * Operation: INSERT_RESULT
         * @param params The parameters associated with this operation call.
         */
        private onInsertResult( params: ISymbolMatrixInsertResultOperationParams ): void {
            const { index, symbols, position } = params;

            // Ignore if this reel is sync'd to another reel. That reel will write this reel's results.
            if ( this.isSyncingToOtherReel( params.index ) ) {
                return;
            }

            // Insert result symbols and positions
            for ( let i = 0; i < symbols.length; i++ ) {
                this._cells[index][i].symbol = symbols[i];

                if ( position !== undefined ) {
                    this._cells[index][i].y = position + i;
                }
            }

            // Sync
            this.sync( params.index );
        }

        /**
         * Operation: SHIFT
         * @param params 
         */
        private onShift( params: ISymbolMatrixShiftOperationParams ): void {

            // Shift this reel (only if we're not syncing to another reel. In such a case, that reel will initiate the shift for this reel)
            if ( !this.isSyncingToOtherReel( params.index ) ) {
                this.shift( params );

                // Shift any reels synced to this one
                for ( const syncEntry of this._syncEntries ) {
                    if ( params.index === syncEntry.reelIndexToSyncTo ) {

                        // Shift synced reel
                        this.shift( { ...params, index: syncEntry.reelIndex } );

                        // Copy symbols up to and including the insertion index on the synced reel
                        // TODO: Can call sync() instead?
                        for ( let i = 0; i <= this._insertionIndex; i++ ) {
                            this._cells[syncEntry.reelIndex][i].y = this._cells[syncEntry.reelIndexToSyncTo][i].y;
                            this._cells[syncEntry.reelIndex][i].symbol = this._cells[syncEntry.reelIndexToSyncTo][i].symbol;
                        }

                    }
                }
            }
        }

        /**
         * Operation: SYNC_REELS
         * @param params The parameters associated with this operation call.
         */
        private onSync( params: ISymbolMatrixSyncOperationParams ): void {
            this._syncEntries = params.syncEntries;
        }

        /**
         * Syncs a reel by reel index, inheriting any properties from a syncing reel to the passed reel, if any.
         * @param reelIndex 
         */
        private sync( reelIndex: number, updateResolutionBuffer: boolean = false ): void {
            const bufferIndex = updateResolutionBuffer ? this._visAreaIndex : this._insertionIndex;

            for ( const syncEntry of this._syncEntries ) {
                if ( reelIndex === syncEntry.reelIndexToSyncTo ) {
                    for ( let i = 0; i <= bufferIndex; i++ ) {
                        this._cells[syncEntry.reelIndex][i].y = this._cells[syncEntry.reelIndexToSyncTo][i].y;
                        this._cells[syncEntry.reelIndex][i].symbol = this._cells[syncEntry.reelIndexToSyncTo][i].symbol;
                    }

                }
            }
        }

        /**
         * Performs a shift.
         * @param params 
         */
        private shift( params: ISymbolMatrixShiftOperationParams ): void {
            const index = params.index;
            const delta = params.delta;
            let count: number;
            let shiftFunc: ( index: number ) => void;

            // Increment shift count
            this.numShifts[index]++;

            // Detect the direction and count from the delta, and map the function
            // that will handle that particular delta.
            if ( delta.y < 0 ) {
                shiftFunc = this.shiftUp;
                count = delta.y;
            } else if ( delta.y > 0 ) {
                shiftFunc = this.shiftDown;
                count = delta.y;
            }

            // Our count should always be positive, regardless of input delta
            count = Math.abs( count );

            // Perform shifts
            for ( let i = 0; i < count; i++ ) {
                shiftFunc.call( this, index );
            }
        }

        /**
         * Shifts a column up.
         * @param columnIndex
         */
        private shiftUp( columnIndex: number ): void {
            const column = this._cells[columnIndex];
            const count = column.length;
            const reelSet = this._reelSet;

            for ( let y = 0; y < count - 1; y++ ) {
                const currentRow = column[y];
                const previousRow = column[y + 1];
                currentRow.symbol = previousRow.symbol;
                currentRow.y = previousRow.y;
            }

            if ( count > 1 ) {
                column[count - 1].y = column[count - 2].y + 1;
                column[count - 1].symbol = reelSet.getSymbolAt( columnIndex, column[count - 1].y );
            }
        }

        /**
         * Shifts a column down.
         * @param columnIndex
         */
        private shiftDown( columnIndex: number ): void {
            const column = this._cells[columnIndex];
            const count = column.length;
            const reelSet = this._reelSet;

            for ( let y = 1; y < count; y++ ) {
                const currentRow = column[count - y];
                const previousRow = column[count - y - 1];
                currentRow.symbol = previousRow.symbol;
                currentRow.y = previousRow.y;
            }

            if ( count > 1 ) {
                column[0].y = column[1].y - 1;
                column[0].symbol = reelSet.getSymbolAt( columnIndex, column[0].y );
            }
        }

        /**
         * Utility method that returns true if the passed reel index is synced to
         * another reel.
         * @param reelIndex Reel index to test.
         */
        private isSyncingToOtherReel( reelIndex: number ): boolean {
            for ( const syncEntry of this._syncEntries ) {
                if ( syncEntry.reelIndex === reelIndex ) {
                    return true;
                }
            }
            return false;
        }

        /**
         * Prints the symbol grid model state.
         */
        /* tslint:disable-next-line */
        public print(): void {
            /* DEBUG_START */
            /* tslint:disable */
            // console.log( "    ==============  ==============  ==============  ==============  ==============  " );
            for ( let y = 0; y < this._cells[0].length; y++ ) {
                let rowString = "";

                if ( y === this._resolutionIndex ) {
                    // console.log( "-<_resolution>" );
                }
                if ( y === this._resolutionIndex + 1 ) {
                    console.log( "-</_resolution>" );
                }

                if ( y === this._insertionIndex ) {
                    // console.log( "-<_insertion>" );
                }

                if ( y === this._insertionIndex + 1 ) {
                    console.log( "-</_insertion>" );
                }

                if ( y === this._visAreaIndex ) {
                    // console.log( "-<visArea>" )
                }

                if ( y === this._visAreaIndex + this._matrix.size.y ) {
                    console.log( "-</visArea>" )
                }

                for ( let x = 0; x < this._cells.length; x++ ) {
                    rowString += StringUtilities.padEnd( this._cells[x][y].y + " [" + this._cells[x][y].symbol + "]", 16, " " );
                }
                console.log( StringUtilities.padEnd( y + ":", 4, " " ), rowString );
            }
            /* tslint:enable */
            /* DEBUG_END */
        }
    }
}
