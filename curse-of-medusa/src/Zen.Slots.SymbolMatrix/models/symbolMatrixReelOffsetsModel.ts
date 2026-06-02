/// <reference path="../enums/symbolMatrixModelTypes.ts" />

module Zen.Slots {

    /**
     * The SymbolMatrixReelOffsetsModel for maintaining a 3d representation of offsets when a shift occurs.
     * These offsets can then be used to look up, for example, a position on a reelstrip.
     */
    export class SymbolMatrixReelOffsetsModel extends BaseSymbolMatrixModel implements ISymbolMatrixModel {
        private _cells: Zen.Vector3[][][];

        /**
         * Creates a SymbolMatrixReelOffsetsModel instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix.removeOperationListener( SymbolMatrixOperations.SHIFT, this.shift.bind( this ) );
            this._cells.length = 0;
            this._cells = undefined;

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModelTypes.OFFSETS;
        }

        /**
         * Applies parameters to this factory product.
         * @param params The parameters to populate this instance from.
         */
        public applyParams( params: SymbolMatrixModelConfig ): void {
            super.applyParams( params );
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            this._dataProvider = ( this._matrix as SymbolMatrix ).getModelDataProvider( this._config.dataProvider );

            // Add operation listeners
            this._matrix.addOperationListener( SymbolMatrixOperations.SHIFT, this.shift.bind( this ) );

            // Get initial reel state
            const reelState = this._dataProvider.initialReelState;
            const reelStops = ( reelState.reelStops && reelState.reelStops.length > 0 ) ?
                reelState.reelStops : this._matrix.generateReelStops( reelState.symbolList );

            // Initialize and populate cells with initial reel stops
            this._cells = [];
            for ( let x = 0; x < this._matrix.paddedSize.x; x++ ) {
                this._cells[x] = [];
                for ( let y = 0; y < this._matrix.paddedSize.y; y++ ) {
                    this._cells[x][y] = [];
                    for ( let z = 0; z < this._matrix.paddedSize.z; z++ ) {
                        if ( this._config.direction === Zen.Direction.vertical ) {
                            this._cells[x][y][z] = new Vector3( x, y + reelStops[x], z );
                        } else {
                            this._cells[x][y][z] = new Vector3( x + reelStops[y], y, z );
                        }
                    }
                }
            }
        }

        /**
         * Updates the offset, targeting the center cell. All cells for the passed column (y)
         * will also be derived and updated.
         * @param x 
         * @param y 
         * @param z 
         */
        public setOffsetAt( x: number, y: number, z: number = 0 ): void {

            if ( this._config.direction === Zen.Direction.vertical ) {
                // The initial index, accounting for padding. Currently, in Zen,
                // the top row are our reel stops.
                const center = this._matrix.padding.y;

                // Update the offsets
                for ( let i = 0; i < this._matrix.paddedSize.y; i++ ) {
                    this._cells[x][i][z] = new Zen.Vector3( x, y - center + i, z );
                }
            } else {
                // The initial index, accounting for padding. Currently, in Zen,
                // the top row are our reel stops.
                const center = this._matrix.padding.x;

                // Update the offsets
                for ( let i = 0; i < this._matrix.paddedSize.x; i++ ) {
                    this._cells[i][y][z] = new Zen.Vector3( x - center + i, y, z );
                }
            }
        }

        /**
         * Retrieves an offset at the inputted location.
         * @param x
         * @param y
         * @param z
         */
        public getOffsetAt( x: number, y: number, z: number = 0 ): Zen.Vector3 {
            return this._cells[x][y][z];
        }

        /**
         * Performs a shift.
         * @param index The target index to perform a shift. If horizontal, will apply to the entire row. If vertical,
         *              will apply to the entire column. If deep, will apply to the entire depth/layer.
         * @param delta The amount to shift.
         */
        private shift( params: ISymbolMatrixShiftOperationParams ) {
            const index = params.index;
            const delta = params.delta;

            let shiftFunc: ( index: number ) => void;
            let count: number;

            // Detect the direction and count from the delta, and map the function
            // that will handle that particular delta.
            if ( delta.x < 0 ) {
                shiftFunc = this.shiftLeft;
                count = delta.x;
            } else if ( delta.x > 0 ) {
                shiftFunc = this.shiftRight;
                count = delta.x;
            } else if ( delta.y < 0 ) {
                shiftFunc = this.shiftUp;
                count = delta.y;
            } else if ( delta.y > 0 ) {
                shiftFunc = this.shiftDown;
                count = delta.y;
            } else if ( delta.z < 1 ) {
                shiftFunc = this.shiftBack;
                count = delta.z;
            } else if ( delta.z > 1 ) {
                shiftFunc = this.shiftForward;
                count = delta.z;
            }

            // Our count should always be positive, regardless of input delta
            count = Math.abs( count );

            // Perform shifts
            for ( let i = 0; i < count; i++ ) {
                shiftFunc.call( this, index );
            }
        }

        /**
         * Shifts a row left.
         * @param rowIndex
         */
        private shiftLeft( rowIndex: number ): void {
            let m = this._matrix;
            let firstCol = this._cells[0][rowIndex];

            for ( let x = 0; x < m.paddedSize.x - 1; x++ ) {
                this._cells[x][rowIndex] = this._cells[x + 1][rowIndex];
            }

            this._cells[m.paddedSize.x - 1][rowIndex] = firstCol;

            for ( let firstColLayer of firstCol ) {
                firstColLayer.x += m.paddedSize.x;
            }
        }

        /**
         * Shifts a row right.
         * @param rowIndex
         */
        private shiftRight( rowIndex: number ): void {
            let m = this._matrix;
            let lastCol = this._cells[m.paddedSize.x - 1][rowIndex];

            for ( let x = 1; x < m.paddedSize.x; x++ ) {
                this._cells[m.paddedSize.x - x][rowIndex] = this._cells[m.paddedSize.x - x - 1][rowIndex];
            }

            this._cells[0][rowIndex] = lastCol;

            for ( let lastColLayer of lastCol ) {
                lastColLayer.x -= m.paddedSize.x;
            }
        }

        /**
         * Shifts a column up.
         * @param columnIndex
         */
        private shiftUp( columnIndex: number ): void {
            let m = this._matrix;
            let firstRow = this._cells[columnIndex][0];

            for ( let y = 0; y < m.paddedSize.y - 1; y++ ) {
                this._cells[columnIndex][y] = this._cells[columnIndex][y + 1];
            }

            this._cells[columnIndex][m.paddedSize.y - 1] = firstRow;

            for ( let firstRowLayer of firstRow ) {
                firstRowLayer.y += m.paddedSize.y;
            }
        }

        /**
         * Shifts a column down.
         * @param columnIndex
         */
        private shiftDown( columnIndex: number ): void {
            let m = this._matrix;
            let lastRow = this._cells[columnIndex][m.paddedSize.y - 1];

            for ( let y = 1; y < m.paddedSize.y; y++ ) {
                this._cells[columnIndex][m.paddedSize.y - y] = this._cells[columnIndex][m.paddedSize.y - y - 1];
            }

            this._cells[columnIndex][0] = lastRow;

            for ( let lastRowLayer of lastRow ) {
                lastRowLayer.y -= m.paddedSize.y;
            }
        }

        /**
         * Shifts a layer back.
         * @param depthIndex
         */
        private shiftBack( depthIndex: number ): void {
            throw new Error( "Not yet implemented." );
        }

        /**
         * Shifts a layer forward.
         * @param depthIndex
         */
        private shiftForward( depthIndex: number ): void {
            throw new Error( "Not yet implemented." );
        }

    }

}
