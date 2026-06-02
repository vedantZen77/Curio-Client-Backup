module Zen.Slots {

    /**
     * Options used when creating a jumbo grid.
     */
    export interface IJumboGridOptions {

        /**
         * The width of the jumbo grid.
         */
        width: number;

        /**
         * The height of the jumbo grid.
         */
        height: number;

        /**
         * If true, the root of a jumbo group will start from the last found cell (the bottom or right).
         */
        reverseRoot: boolean;
    }

    /**
     * Defines a JumboGrid shape.
     */
    export interface IJumboGridShape {

        /**
         * Allowed symbols to match this shape.
         */
        symbols: string[];

        /**
         * The width of the shape.
         */
        width: number;

        /**
         * The height of the shape.
         */
        height: number;

        /**
         * Defines the minimum horizontal position this shape's root may originate from. Optional.
         */
        minimumRootX?: number;

        /**
         * Defines the minimum vertical position this shape shape's root may originate from. Optional.
         */
        minimumRootY?: number;

        /**
         * Defines the maximum horizontal position this shape shape's root may originate from. Optional.
         */
        maximumRootX?: number;

        /**
         * Defines the maximum vertical position this shape shape's root may originate from. Optional.
         */
        maximumRootY?: number;
    }

    /**
     * Defines a jumbo grid partition.
     */
    export interface IJumboGridPartition {

        /**
         * The horizontal start position of the partition.
         */
        x: number;

        /**
         * The vertical start position of the partition.
         */
        y: number;

        /**
         * The width of the partition.
         */
        width: number;

        /**
         * The height of the partition.
         */
        height: number;
    }

    /**
     * Information of a individual jumbo grid cell.
     */
    export interface IJumboGridCellInfo {

        /**
         * Name of symbol at this location.
         */
        symbol: string;

        /**
         * Absolute horizontal position of this cell within the grid, regardless of partition.
         */
        absoluteX: number;

        /**
         * Absolute vertical position of this cell within the grid, regardless of partition.
         */
        absoluteY: number;

        /**
         * Relative horizontal position of this cell within its partition.
         */
        relativeX: number;

        /**
         * Relative vertical position of this cell within its partition.
         */
        relativeY: number;

        /**
         * Returns true if this is a root (origin) cell.
         */
        isRoot: boolean;

        /**
         * Returns true if this is a child cell of a root cell.
         */
        isChild: boolean;

        /**
         * The width of the shape this cell belongs to.
         */
        width: number;

        /**
         * The height of the shape this cell belongs to.
         */
        height: number;

        /**
         * The reference to the root cell, if any.
         */
        root?: IJumboGridCellInfo;
    }

    /**
     * A JumboGrid is a data structure that can be used to query data about jumbo/stacked symbols.
     */
    export class JumboGrid implements Zen.IDestroyable {
        private _options: IJumboGridOptions;
        private _width: number;
        private _height: number;
        private _cells: IJumboGridCellInfo[][] | undefined;
        private _partitions: JumboGridPartition[] | undefined;
        private _shapes: IJumboGridShape[] = [];
        private _horizontalSplits: number[];
        private _verticalSplits: number[];

        /**
         * Constructor.
         * @param options Grid options.
         */
        public constructor( options: IJumboGridOptions ) {
            this._options = options;
            this._width = options.width;
            this._height = options.height;
        }

        /**
         * Destructor.
         */
        public destroy(): void {
            for ( const partition of this._partitions ) {
                partition.destroy();
            }

            this._cells.length = 0;
            this._partitions.length = 0;
            this._shapes.length = 0;
            this._options = undefined;
            this._cells = undefined;
            this._partitions = undefined;
            this._shapes = undefined;
        }

        /**
         * The width of this grid.
         */
        public get width(): number {
            return this._width;
        }

        /**
         * The height of this grid.
         */
        public get height(): number {
            return this._height;
        }

        /**
         * Returns the cells of this grid.
         */
        public get cells(): IJumboGridCellInfo[][] | undefined {
            return this._cells;
        }

        /**
         * Returns the info of a cell at the specified position.
         */
        public getCellInfo( x: number, y: number ): IJumboGridCellInfo {
            if ( this._cells === undefined ) {
                throw new Error( "Attempted to partition an uninitialized grid." );
            }

            for ( const partition of this._partitions ) {
                const cell = partition.getCellAt( x, y );
                if ( cell ) {
                    return cell;
                }
            }

            throw new Error( "Cell not found at " + x + "," + y );
        }

        /**
         * Gets the symbols at the passed reel index.
         * @param reelIndex
         */
        public getReelSymbols( reelIndex: number ): string[] {
            const output: string[] = [];

            for ( let y = 0; y < this._height; y++ ) {
                output.push( this.getCellInfo( reelIndex, y ).symbol );
            }

            return output;
        }

        /**
         * Sets the symbols at the passed reel index.
         * @param reelIndex
         * @param symbols 
         */
        public setReelSymbols( reelIndex: number, symbols: string[] ): void {
            for ( let y = 0; y < symbols.length; y++ ) {
                this._cells[reelIndex][y].symbol = symbols[y];
                this.getCellInfo( reelIndex, y ).symbol = symbols[y];
            }
        }

        /**
         * Registers a shape for drawing.
         * @param shape
         */
        public registerShape( shape: IJumboGridShape ) {
            this._shapes.push( shape );
        }

        /**
         * Syncs the grid with the passed inputs.
         * @param x         Column index. 
         * @param symbols   Symbol list. 
         */
        public sync( x: number, symbols: string[] ): void {

            if ( this._cells === undefined ) {
                this._cells = [];
            }

            if ( this._cells[x] === undefined ) {
                this._cells[x] = [];
            }

            for ( let y = 0; y < symbols.length; y++ ) {
                this._cells[x][y] = {
                    symbol: symbols[y],
                    absoluteX: x,
                    absoluteY: y,
                    relativeX: x,
                    relativeY: y,
                    isRoot: false,
                    isChild: false,
                    width: 1,
                    height: 1,
                };
            }
        }

        /**
         * Creates a vertical split at the passed position. 
         * @param x 
         */
        public createVerticalSplit( x: number ): void {
            if ( this._verticalSplits.indexOf( x ) === -1 ) {
                this._verticalSplits.push( x );
            }
        }

        /**
         * Creates a horizontal split at the passed position. 
         * @param y
         */
        public createHorizontalSplit( y: number ): void {
            if ( this._horizontalSplits.indexOf( y ) === -1 ) {
                this._horizontalSplits.push( y );
            }
        }

        /**
         * Moves all horizontal splits by the passed deltas.
         * @param delta 
         */
        public moveHorizontalSplits( delta: number ): void {
            const output: number[] = [];

            for ( const split of this._horizontalSplits ) {
                let value = split + delta;
                if ( value >= 0 && value < this._height ) {
                    output.push( value );
                }
            }

            this._horizontalSplits = output;
        }

        /**
         * Clears all splits, horizontal or vertical.
         */
        public clearSplits(): void {
            this._horizontalSplits = [];
            this._verticalSplits = [];
        }

        /**
         * Creates partitions from all defined splits.
         */
        public createPartitionsFromSplits(): void {
            this._partitions = [];

            // Sort edges
            this._horizontalSplits.sort( ( a, b ) => a - b );
            this._verticalSplits.sort( ( a, b ) => a - b );

            // Create end-edge splits
            this.createHorizontalSplit( this.height );
            this.createVerticalSplit( this.width );

            let id = 0;
            for ( let yIndex = 0; yIndex < this._horizontalSplits.length; yIndex++ ) {
                for ( let xIndex = 0; xIndex < this._verticalSplits.length; xIndex++ ) {

                    const topEdge: number = yIndex === 0 ? 0 : this._horizontalSplits[yIndex - 1];
                    const bottomEdge: number = this._horizontalSplits[yIndex];

                    const leftEdge: number = xIndex === 0 ? 0 : this._verticalSplits[xIndex - 1];
                    const rightEdge: number = this._verticalSplits[xIndex];

                    const boundary: IJumboGridPartition = {
                        x: leftEdge,
                        y: topEdge,
                        width: rightEdge - leftEdge,
                        height: bottomEdge - topEdge,
                    };

                    this.createPartition( id++, boundary );
                }
            }
        }

        /**
         * Partitions the grid.
         * @param partitionBoundaries
         */
        public partition( partitionBoundaries: IJumboGridPartition[] ): void {
            if ( this._cells === undefined ) {
                throw new Error( "Attempted to partition an uninitialized grid. Does sync() need to be called?" );
            }

            // Initialize
            this._partitions = [];

            // Ensure total partitioned area equals area of grid
            const totalArea = partitionBoundaries.reduce( ( a, c ) => a + c.width * c.height, 0 );
            if ( totalArea !== this._width * this._height ) {
                throw new Error( `Partitioned area (${totalArea}) does not match total area ${this._width * this._height}.` );
            }

            // Create partitions
            for ( let i = 0; i < partitionBoundaries.length; i++ ) {
                const boundary = partitionBoundaries[i];
                this.createPartition( i, boundary );
            }
        }

        /**
         * Finds all shapes.
         * @param shapes Array of IJumboGridShape objects to search for.
         */
        public findShapes( shapes: IJumboGridShape[] ): void {
            if ( this._partitions === undefined ) {
                throw new Error( "Grid not partitioned." );
            }

            for ( const partition of this._partitions ) {
                partition.findShapes( shapes );
            }
        }

        /**
         * Debug print routine.
         */
        public print() {
            /* DEBUG_START */
            /* tslint:disable */
            if ( this._partitions ) {
                for ( const partition of this._partitions ) {
                    partition.print();
                }
            } else {
                console.log( 'No partitions.' );
            }
            /* tslint:enable */
            /* DEBUG_END */
        }

        /**
         * Creates a partition.
         * @param id        Partition id.
         * @param boundary  Partition boundary.
         */
        private createPartition( id: number, boundary: IJumboGridPartition ): void {
            const partitionCells: IJumboGridCellInfo[][] = [];

            // Copy cells
            for ( let x = 0; x < boundary.width; x++ ) {
                partitionCells[x] = [];
                for ( let y = 0; y < boundary.height; y++ ) {
                    partitionCells[x][y] = {
                        ...this._cells[x + boundary.x][y + boundary.y],
                        relativeX: x,
                        relativeY: y,
                    };
                }
            }

            // Create partition
            const partition = new JumboGridPartition( partitionCells, {
                id,
                width: boundary.width,
                height: boundary.height,
                reverseRoot: this._options.reverseRoot
            } );

            // Save partition
            this._partitions.push( partition );
        }
    }

}