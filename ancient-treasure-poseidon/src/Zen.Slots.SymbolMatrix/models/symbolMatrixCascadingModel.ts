module Zen.Slots {

    /**
     * Serves as frontend to our cascading data, allowing us to perform mutable
     * operations (insert, remove, cascade, release) on a CascadingGrid.
     */
    export class SymbolMatrixCascadingModel extends BaseSymbolMatrixModel implements ISymbolMatrixModel {

        // Reference to the CascadingGrid data structure
        private _grid: CascadingGrid;

        // Table of deltas that occur after a cascade
        private _deltasTable: Zen.Vector3[][][];

        // Table of flags that denote which cells have an empty cell for insertions to occur
        private _insertionsTable: number[][][];

        /**
         * The direction in which cascaded symbols should move.
         * Should be a vector with only one non-zero component whose value should be 1 or -1.
         */
        protected _cascadeDirection: Zen.Vector3 = new Zen.Vector3( 0, 1, 0 );

        /**
         * Creates an instance of a CascadingSymbolsModel.
         * @param grid 
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._grid.destroy();
            this._grid = undefined;
            this._deltasTable = undefined;

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModelTypes.CASCADING;
        }

        /**
         * Returns the deltas.
         */
        public get deltas(): Zen.Vector3[][][] {
            return this._deltasTable;
        }

        /**
         * Returns the insertions.
         */
        public get insertions(): number[][][] {
            return this._insertionsTable;
        }

        /**
         * Applies the params for this factory product.
         */
        public applyParams( params: SymbolMatrixModelConfig ): void {
            super.applyParams( params );

            if ( params.config?.cascadeDirection !== undefined ) {
                this._cascadeDirection = Zen.Vector3.zero.populateFromJson( params.config.cascadeDirection );
            }
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            this._grid = new CascadingGrid( matrix.size.clone() );
        }

        /**
         * Performs an insertion operation, by inserting a non-empty cell where
         * a empty cell currently exists.
         */
        public insert(): void {
            const s = this._grid.size;

            // Calculate tables
            this.calculateInsertionsTable( this._grid.getContents() );

            for ( let x = 0; x < s.x; x++ ) {
                for ( let y = 0; y < s.y; y++ ) {
                    for ( let z = 0; z < s.z; z++ ) {

                        if ( this._grid.getContentsAt( x, y, z ).isEmpty ) {
                            this._grid.insert( x, y, z );
                        }
                    }
                }
            }
        }

        /**
         * Removes the passed cell positions and marks them as empty.
         * @param positions
         */
        public remove( positions: Zen.Vector3[] ): void {
            for ( let position of positions ) {
                this._grid.remove( position.x, position.y, position.z );
            }
        }

        /**
         * Performs a full cascade operation.
         */
        public cascade(): void {

            // Save pre-cascade grid contents
            const preCascadeTable = this._grid.getContents();

            // Cascade until no further operations occur
            let cascading = true;
            while ( cascading ) {
                cascading = this._grid.cascade( this._cascadeDirection ) > 0;
            }

            // Save post-cascade grid contents
            const postCascadeTable = this._grid.getContents();

            // Calculate tables
            this.calculateDeltasTable( preCascadeTable, postCascadeTable );
        }

        /**
         * Performs a full release on the cascading model.
         */
        public release(): void {
            this._grid.release();
        }

        /**
         * Utility debug method which prints out the contents of this model.
         */
        public print( caption: string, depth: number = 0 ): void {
            /* DEBUG_START */
            /* tslint:disable */
            const s = this._grid.size;

            console.log( "[" + caption + "]" );
            for ( let y = 0; y < s.y; y++ ) {
                let row: string = "[" + y + "]: ";
                for ( let x = 0; x < s.x; x++ ) {

                    row += this._grid.getContentsAt( x, y, depth ).isFilled ? "x" : "-";
                }
                console.log( row );
            }
            /* tslint:enable */
            /* DEBUG_END */
        }

        /**
         * Searches within the passed input table, and returns the position of the cell
         * with the matching passed id.
         * @param id
         * @param table 
         */
        private findPositionIn( id: number, table: CascadingGridCell[][][] ): Zen.Vector3 {
            const s = this._grid.size;

            for ( let x = 0; x < s.x; x++ ) {
                for ( let y = 0; y < s.y; y++ ) {
                    for ( let z = 0; z < s.z; z++ ) {

                        if ( id === table[x][y][z].id ) {
                            return new Zen.Vector3( x, y, z );
                        }
                    }
                }
            }

            throw new Error( "New position not found for grid cell: " + id );
        }

        /**
         * Calculates the insertions table and deltas table.
         * @param pre
         * @param post
         */
        private calculateDeltasTable( pre: CascadingGridCell[][][], post: CascadingGridCell[][][] ): void {
            let deltasTable: Zen.Vector3[][][] = [];
            const s = this._grid.size;

            // Populate
            for ( let x = 0; x < s.x; x++ ) {
                deltasTable[x] = [];

                for ( let y = 0; y < s.y; y++ ) {
                    deltasTable[x][y] = [];

                    for ( let z = 0; z < s.z; z++ ) {
                        deltasTable[x][y][z] = Zen.Vector3.zero;
                    }
                }
            }

            // Calculate deltas and injections
            for ( let x = 0; x < s.x; x++ ) {
                for ( let y = 0; y < s.y; y++ ) {
                    for ( let z = 0; z < s.z; z++ ) {

                        // Deltas
                        if ( pre[x][y][z].isEmpty ) {
                            deltasTable[x][y][z] = Zen.Vector3.zero;
                        } else {
                            const newPosition = this.findPositionIn( pre[x][y][z].id, post );
                            deltasTable[x][y][z] = new Zen.Vector3( newPosition.x - x, newPosition.y - y, newPosition.z - z );
                        }
                    }
                }
            }

            this._deltasTable = deltasTable;
        }

        /**
         * Calculates the insertions table and deltas table.
         * @param pre
         * @param post
         */
        private calculateInsertionsTable( post: CascadingGridCell[][][] ): void {
            let insertionTable: number[][][] = [];
            const s = this._grid.size;

            // Populate
            for ( let x = 0; x < s.x; x++ ) {
                insertionTable[x] = [];

                for ( let y = 0; y < s.y; y++ ) {
                    insertionTable[x][y] = [];

                    for ( let z = 0; z < s.z; z++ ) {
                        insertionTable[x][y][z] = 0;
                    }
                }
            }

            // Calculate deltas and injections
            for ( let x = 0; x < s.x; x++ ) {
                for ( let y = 0; y < s.y; y++ ) {
                    for ( let z = 0; z < s.z; z++ ) {

                        // Injections
                        if ( post[x][y][z].isEmpty ) {
                            insertionTable[x][y][z] = 1;
                        }
                    }
                }
            }

            this._insertionsTable = insertionTable;
        }
    }
}