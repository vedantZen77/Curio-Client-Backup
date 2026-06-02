module Zen.Slots {

    /**
     * Jumbo Grid Partition options.
     */
    interface IJumboGridPartitionOptions {

        /**
         * Id of this partition.
         */
        id: number;

        /**
         * Width of this partition.
         */
        width: number;

        /**
         * Height of this partition.
         */
        height: number;

        /**
         * If true, root direction will be reversed.
         */
        reverseRoot?: boolean;
    }

    /**
     * A JumboGridPartition is a single partitioned area within a JumboGrid. By creating partitions,
     * we are able to easily crease "trimmed" areas within a JumboGrid.
     */
    export class JumboGridPartition implements Zen.IDestroyable {
        private _id: number;
        private _cells: IJumboGridCellInfo[][] = [];
        private _occupiedCells: IJumboGridCellInfo[] = [];
        private _options: IJumboGridPartitionOptions;

        /**
         * Creates a JumboGridPartition instance.
         * @param cells     Cells contained within this partition.
         * @param options   Partition options.
         */
        public constructor( cells: IJumboGridCellInfo[][], options: IJumboGridPartitionOptions ) {
            this._id = options.id;
            this._cells = cells;
            this._options = options;
        }

        /**
         * Destructor.
         */
        public destroy(): void {
            this._cells.length = 0;
            this._occupiedCells.length = 0;

            this._cells = undefined;
            this._occupiedCells = undefined;
            this._options = undefined;
        }

        /**
         * Width of this partition.
         */
        public get width(): number {
            return this._options.width;
        }

        /**
         * Height of this partition.
         */
        public get height(): number {
            return this._options.height;
        }

        /**
         * Cells contained within this partition.
         */
        public get cells(): IJumboGridCellInfo[][] {
            return this._cells;
        }

        /**
         * Retrieves a cell within this partition by index.
         * @param x Horizontal position.
         * @param y Vertical position.
         */
        public getCellAt( x: number, y: number ): IJumboGridCellInfo | undefined {
            for ( const col of this._cells ) {
                for ( const cell of col ) {
                    if ( cell.absoluteX === x && cell.absoluteY === y ) {
                        return cell;
                    }
                }
            }

            return undefined;
        }

        /**
         * Finds all shapes.
         */
        public findShapes( shapes: IJumboGridShape[] ): void {
            for ( const shape of shapes ) {
                this.findShape( shape );
            }
        }

        /**
         * Finds a shape. 
         * @param shape
         */
        private findShape( shape: IJumboGridShape ): void {
            for ( let x = 0; x < this._cells.length; x++ ) {
                for ( let y = 0; y < this._cells[x].length; y++ ) {
                    this.findShapeAt( shape, x, y );
                }
            }
        }

        /**
         * Finds a shape at the specified position.
         * @param shape Shape to find.
         * @param x     Horizontal position.
         * @param y     Vertical position.
         */
        private findShapeAt( shape: IJumboGridShape, x: number, y: number ): IJumboGridCellInfo[] | null {
            const matches: IJumboGridCellInfo[] = [];
            const root = this._cells[x][y];

            // Test minimum x
            if ( shape.minimumRootX !== undefined && x < shape.minimumRootX ) {
                return null;
            }

            // Test maximum x
            if ( shape.maximumRootX !== undefined && x > shape.maximumRootX ) {
                return null;
            }

            // Test minimum y
            if ( shape.minimumRootY !== undefined && y < shape.minimumRootY ) {
                return null;
            }

            // Test maximum y
            if ( shape.maximumRootY !== undefined && y > shape.maximumRootY ) {
                return null;
            }

            // Test horizontal boundary
            if ( shape.width + x > this._cells.length ) {
                return null;
            }

            // Test vertical boundary
            if ( shape.height + y > this._cells[x].length ) {
                return null;
            }

            // Test symbol
            if ( shape.symbols.indexOf( root.symbol ) === -1 ) {
                return null;
            }

            // Test
            for ( let col = 0; col < shape.width; col++ ) {
                for ( let row = 0; row < shape.height; row++ ) {
                    const cell = this._cells[col + x][row + y];
                    if ( cell.symbol !== root.symbol || this.cellIsOccupied( cell ) ) {
                        return null;
                    } else {
                        matches.push( cell );
                    }
                }
            }

            // Set dimensions
            root.width = shape.width;
            root.height = shape.height;
            for ( const match of matches ) {
                match.width = shape.width;
                match.height = shape.height;
            }

            // Pass
            this.processPassingResults( root, matches );
            this._occupiedCells.push( root );
            return matches;
        }

        /**
         * Processes passing results.
         * @param root
         * @param matches
         */
        private processPassingResults( root: IJumboGridCellInfo, matches: IJumboGridCellInfo[] ): void {

            // Find root
            let all = matches.concat( root );
            all = all.sort( ( a, b ) => ( a.absoluteX - b.absoluteX ) );
            all = all.filter( ( a ) => a.absoluteX === all[0].absoluteX );
            all = all.sort( ( a, b ) => ( b.absoluteY - a.absoluteY ) );
            root = all[0];

            // Set matches
            for ( const cell of matches ) {
                cell.isRoot = false;
                cell.isChild = true;
                cell.root = root;
            }

            // Update root
            root.isRoot = true;
            root.isChild = false;
            root.root = root;

            // Save occupied cells
            this._occupiedCells = this._occupiedCells.concat( matches );
        }

        /**
         * Returns true if the passed cell is already occupied.
         * @param source
         */
        private cellIsOccupied( source: IJumboGridCellInfo ): boolean {
            for ( const cell of this._occupiedCells ) {
                if ( cell.relativeX === source.relativeX && cell.relativeY === source.relativeY ) {
                    return true;
                }
            }
            return false;
        }

        /**
         * Prints contents of the partition in a human readable form.
         */
        /* tslint:disable-next-line */
        public print(): void {
            /* DEBUG_START */
            /* tslint:disable */
            // console.log( "---" );

            for ( let y = 0; y < this._cells[0].length; y++ ) {
                let row: string = y + ":   ";

                for ( let x = 0; x < this._cells.length; x++ ) {
                    const cell = this._cells[x][y];
                    const msg = cell.symbol;

                    let icon = '*';
                    if ( cell.width > cell.height ) {
                        icon = this._options.reverseRoot ? ">" : '<';
                    }

                    if ( cell.height > cell.width ) {
                        icon = this._options.reverseRoot ? '^' : '🠟';
                    }

                    if ( cell && cell.isChild && cell.root ) {

                        row += StringUtilities.padEnd( msg + "*", 16, " " );

                    } else if ( cell.isRoot ) {

                        row += StringUtilities.padEnd( msg + icon + ( cell.width + "x" + cell.height ), 16, " " );

                    } else {

                        row += StringUtilities.padEnd( msg, 16, " " );
                    }

                    // row += ( cell.isChild ? "*" : "" );
                    // row += ( cell.isRoot ? "!" : "" ) + '\t\t';
                }

                // console.log( row );
            }
            /* tslint:enable */
            /* DEBUG_END */
        }
    }
}