module Zen.Slots {

    /**
     * An iterator which returns grid locations for a grid of a specific size based on the cascade direction.
     */
    interface ICascadeIterator {

        /**
         * Returns the next location to scan in the grid based on the cascade direction.
         * Once all positions have been iterated, undefined is returned.
         */
        getNext(): Zen.Vector3;
    }

    /**
     * A 3d data structure that allows for specific, individual steps on a cascading grid.
     * Performs actual array operations on the internal data structure.
     */
    export class CascadingGrid implements IDestroyable {

        // The size (3d) of our grid.
        private _size: Zen.Vector3;

        // The internal grid data structure.
        private _grid: CascadingGridCell[][][] = [];

        /**
         * Creates a new instance of a CascadingGrid.
         * @param size 
         */
        public constructor( size: Zen.Vector3 ) {
            this._size = size;
            this.setup();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._grid = undefined;
        }

        /**
         * Returns the size, as a Vector3, of the grid.
         */
        public get size(): Zen.Vector3 {
            return this._size;
        }

        /**
         * Returns all cell contents as a 3d array.
         */
        public getContents(): CascadingGridCell[][][] {
            const s = this._size;
            let output = this._grid.concat();

            for ( let x = 0; x < s.x; x++ ) {
                output[x] = this._grid[x].concat();

                for ( let y = 0; y < s.y; y++ ) {
                    output[x][y] = this._grid[x][y].concat();
                }
            }

            return output;
        }

        /**
         * Gets an individual cell.
         * @param x 
         * @param y 
         * @param z 
         */
        public getContentsAt( x: number, y: number, z: number ): CascadingGridCell {
            return this._grid[x][y][z];
        }

        /**
         * Inserts a non-empty cell at the passed location, effectively setting it to true/on.
         * @param x
         * @param y 
         * @param z 
         */
        public insert( x: number, y: number, z: number ): void {
            this._grid[x][y][z] = new CascadingGridCell( true );

        }

        /**
         * Removes a cell at the given location, effectively setting it to false/off.
         * @param x
         * @param y 
         * @param z 
         */
        public remove( x: number, y: number, z: number ): void {
            this._grid[x][y][z] = new CascadingGridCell( false );
        }

        /**
         * Performs an individual cascade step on the data grid.
         */
        public cascade( direction: Zen.Vector3 ): number {
            const s = this._size;
            let numOperations = 0;

            const iterator = this.createCascadeIterator( direction );
            let nextLocation = iterator.getNext();

            while ( nextLocation !== undefined ) {
                const { x, y, z } = nextLocation;

                // Current cell is not empty
                if ( !this._grid[x][y][z].isEmpty ) {

                    // Get new position
                    const newPosition = Zen.Vector3.add( nextLocation, direction );

                    // New position is within grid bounds
                    if ( this.isInBounds( newPosition ) ) {

                        // New position is empty
                        if ( this._grid[newPosition.x][newPosition.y][newPosition.z].isEmpty ) {

                            // Step cell
                            this._grid[newPosition.x][newPosition.y][newPosition.z] = this._grid[x][y][z];

                            // Clear previous cell
                            this._grid[x][y][z] = new CascadingGridCell( false );

                            // Count
                            numOperations++;
                        }
                    }
                }

                nextLocation = iterator.getNext();
            }

            return numOperations;
        }

        /**
         * Removes all cells, effectively setting them all to empty/off/false.
         */
        public release(): void {
            const s = this._size;

            for ( let x = 0; x < s.x; x++ ) {
                for ( let y = 0; y < s.y; y++ ) {
                    for ( let z = 0; z < s.z; z++ ) {
                        this.remove( x, y, z );
                    }
                }
            }
        }

        /**
         * Performs a step on an input vector, stepping it in a direction.
         * @param input
         */
        private step( input: Zen.Vector3 ): Zen.Vector3 {
            return new Zen.Vector3(
                input.x,
                input.y + 1,
                input.z
            );
        }

        /**
         * Returns an iterator that will loop over all symbols in the grid in the desired order based on cascade direction.
         * @param direction The vector describing the direction in which the cascade should occur.
         */
        private createCascadeIterator( direction: Zen.Vector3 ): ICascadeIterator {
            const sliceSize = ( this._size.x * this._size.y );
            const fullSize = ( sliceSize * this._size.z );
            let current = 0;

            // Start at the high or low end in each dimension based on if the direction is positive.
            // If the direction is negative we assume we cascade in the opposite direction.
            const initialPosition = new Zen.Vector3(
                ( direction.x < 0 ) ? ( this._size.x - 1 ) : 0,
                ( direction.y < 0 ) ? ( this._size.y - 1 ) : 0,
                ( direction.z < 0 ) ? ( this._size.z - 1 ) : 0,
            );

            // Next position will always represent the location to be returned on the next getNext() call.
            const nextPosition = initialPosition.clone();

            return {
                getNext: () => {
                    if ( current >= fullSize ) {
                        return undefined;
                    }

                    // On the first iteration, just return the nextPosition as-is.
                    if ( current > 0 ) {

                        // Offset by the direction, then wrap appropriately if it's out of bounds.
                        nextPosition.add( direction );

                        if ( !this.isInBounds( nextPosition ) ) {
                            nextPosition.copyFrom( initialPosition );
                            nextPosition.z = Math.floor( current / sliceSize );

                            if ( direction.x !== 0 ) {
                                nextPosition.y = Math.floor( ( current % sliceSize ) / this._size.x );
                            } else if ( direction.y !== 0 ) {
                                nextPosition.x = Math.floor( ( current % sliceSize ) / this._size.y );
                            }

                            // Wrapping to the next location may have still resulted in an out-of-bounds location.
                            // This means we should be done interating.
                            if ( !this.isInBounds( nextPosition ) ) {
                                return undefined;
                            }
                        }
                    }

                    current++;
                    return nextPosition;
                }
            };
        }

        /**
         * Returns true if the input position is within bounds of the grid size.
         * @param position
         */
        private isInBounds( position: Zen.Vector3 ): boolean {
            return position.x < this._size.x
                && position.x >= 0
                && position.y < this._size.y
                && position.y >= 0
                && position.z < this._size.z
                && position.z >= 0;

        }

        /**
         * Initializes our grid, setting each cell as empty.
         */
        private setup(): void {
            const s = this._size;

            for ( let x = 0; x < s.x; x++ ) {
                this._grid[x] = [];

                for ( let y = 0; y < s.y; y++ ) {
                    this._grid[x][y] = [];

                    for ( let z = 0; z < s.z; z++ ) {
                        // this.remove( x, y, z );  // NOTE: If we wanted to start initially with an empty grid, we should remove instead of insert.
                        this.insert( x, y, z );
                    }
                }

            }
        }
    }
}