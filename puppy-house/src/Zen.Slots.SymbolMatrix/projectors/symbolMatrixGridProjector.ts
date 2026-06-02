module Zen.Slots {

    /**
     * The default SymbolMatrix projector, which allows for grid-like selections with 1d, 2d, and 3d projections.
     */
    export class SymbolMatrixGridProjector implements ISymbolMatrixProjector {

        /**
         * The matrix which this projector projects against.
         */
        protected _matrix: ISymbolMatrix;

        /**
         * The number of cells in the projected matrix excluding those in the padding.
         */
        protected _matrixSizeWithoutPadding: number;

        /**
         * The number of cells in the projected matrix including those in the padding.
         */
        protected _matrixSizeWithPadding: number;

        /**
         * The name of this projector.
         */
        public name: string = "SymbolMatrixGridProjector";

        /**
         * Creates an instance of a BasicSymbolMatrixProjector.
         */
        public constructor() {
            // Empty constructor.
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix = undefined;
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixProjectorTypes.GRID;
        }

        /**
         * Applies parameters to this factory product.
         * @param params The parameters to populate this instance from.
         */
        public applyParams( params: any ): void {
            this._matrix = params.matrix;

            this._matrixSizeWithoutPadding = ( this._matrix.size.x * this._matrix.size.y * this._matrix.size.z );
            this._matrixSizeWithPadding = ( this._matrix.paddedSize.x * this._matrix.paddedSize.y * this._matrix.paddedSize.z );
        }

        /**
         * Accepts a 1D position in grid space and returns the projected cell index of the cell at that position. The returned
         * index will be the absolute index of that cell within the cells array.
         * @param position The position to project.
         * @param inputIsAbsolutePosition (Optional) Indicates if the provided position is an absolute position which already accounts 
         *  for padding.
         *  If true, the absolute position will be returned as-is, as the input position will correlate exactly with the output cell index.
         *  If false, it is treated as a vis area position and will have padding added to it accordingly. Default false.
         * 
         * @returns The projected cell index. If the provided position doesn't project to a valid cell index under the specified settings, 
         *  undefined will be returned instead.
         */
        public project( position: number, inputIsAbsolutePosition: boolean = false ): number {
            if ( inputIsAbsolutePosition ) {

                // Validate that the provided absolute position is within the matrix bounds before returning it.
                if ( position < 0 || position >= this._matrixSizeWithPadding ) {
                    return undefined;
                }
                return position;
            } else {

                // Validate that the provided absolute position is within the visible matrix bounds before returning it.
                if ( position < 0 || position >= this._matrixSizeWithoutPadding ) {
                    return undefined;
                }

                const m = this._matrix;
                const c = Math.floor( position / m.size.y );
                return position + m.padding.y + ( m.padding.y * 2 * c ) + ( m.padding.x * m.paddedSize.y );
            }
        }

        /**
         * Accepts a 2D position in grid space and returns the projected cell index of the cell at that position. The returned
         * index will be the absolute index of that cell within the cells array.
         * @param x The x-coordinate of the cell whose absolute cell index will be returned (column).
         * @param y The y-coordinate of the cell whose absolute cell index will be returned (row).
         * @param inputIsAbsolutePosition (Optional) Indicates if the provided position is an absolute position which already accounts 
         *  for padding. If false, it is treated as a vis area position and will have padding added to it accordingly. Default false.
         * 
         * @returns The projected cell index. If the provided position doesn't project to a valid cell index under the specified settings,
         *  undefined will be returned instead.
         */
        public project2d( x: number, y: number, inputIsAbsolutePosition: boolean = false ): number {
            if ( !inputIsAbsolutePosition ) {
                x += this._matrix.padding.x;
                y += this._matrix.padding.y;
            }

            // Validate that the projected coords are within the projected matrix bounds.
            if (
                ( x < 0 || x >= this._matrix.paddedSize.x ) ||
                ( y < 0 || y >= this._matrix.paddedSize.y )
            ) {
                return undefined;
            }

            return this.project( ( x * this._matrix.paddedSize.y ) + y, true );
        }

        /**
         * Accepts a 3D position in grid space and returns the projected cell index of the cell at that position. The returned
         * index will be the absolute index of that cell within the cells array.
         * @param x The x-coordinate of the cell whose absolute cell index will be returned (column).
         * @param y The y-coordinate of the cell whose absolute cell index will be returned (row).
         * @param z The z-coordinate of the cell whose absolute cell index will be returned (slice).
         * @param inputIsAbsolutePosition (Optional) Indicates if the provided position is an absolute position which already accounts 
         *  for padding. If false, it is treated as a vis area position and will have padding added to it accordingly. Default false.
         * 
         * @returns The projected cell index. If the provided position doesn't project to a valid cell index under the specified settings,
         *  undefined will be returned instead.
         */
        public project3d( x: number, y: number, z: number, inputIsAbsolutePosition: boolean = false ): number {
            if ( !inputIsAbsolutePosition ) {
                x += this._matrix.padding.x;
                y += this._matrix.padding.y;
                z += this._matrix.padding.z;
            }

            // Validate that the projected coords are within the projected matrix bounds.
            if (
                ( x < 0 || x >= this._matrix.paddedSize.x ) ||
                ( y < 0 || y >= this._matrix.paddedSize.y ) ||
                ( z < 0 || z >= this._matrix.paddedSize.z )
            ) {
                return undefined;
            }

            const sliceSize = ( this._matrix.paddedSize.x * this._matrix.paddedSize.y );
            return this.project( ( x * this._matrix.paddedSize.y ) + y + ( sliceSize * z ), true );
        }

        /**
         * Accepts an absolute cell index within the cells array and returns an unprojected 1D position in grid space. Whether or not the
         * returned position will be an absolute position is based on the provided "outputAbsoluteGridPosition" setting.
         * @param index The absolute cell index to unproject.
         * @param outputAbsoluteGridPosition (Optional) Indicates whether the passed cell index should be converted into an absolute 
         *  cell position or into a vis area position.
         *  If true, the index will be returned as-is, as the input cell index will correlate exactly with the output position.
         *  If false, it is converted into a vis area position which does not account for padding. Default false.
         *
         * @returns The unprojected position. If the provided index doesn't project to a valid position under the specified settings,
         *  undefined will be returned instead.
         */
        public unproject( index: number, outputAbsoluteGridPosition: boolean = false ): number {
            if ( index < 0 || index >= this._matrixSizeWithPadding ) {
                return undefined;
            }

            if ( outputAbsoluteGridPosition ) {
                return index;
            } else {

                const m = this._matrix;
                const c = Math.floor( index / m.paddedSize.y ) - m.padding.x;
                const r = ( index % m.paddedSize.y ) - m.padding.y;

                // If the calculated row/column are within the padding, it's not a valid vis area position.
                if (
                    ( c < 0 || c >= this._matrix.size.x ) ||
                    ( r < 0 || r >= this._matrix.size.y )
                ) {
                    return undefined;
                }

                return ( c * m.size.y ) + r;
            }
        }

        /**
         * Accepts an absolute cell index within the cells array and returns an unprojected 2D position in grid space. Whether or not the
         * returned position will be an absolute position is based on the provided "outputAbsoluteGridPosition" setting.
         * @param index The absolute cell index to unproject.
         * @param outputAbsoluteGridPosition (Optional) Indicates whether the passed cell index should be converted into an absolute 
         *  cell position or into a vis area position.
         *  If true, the index will be projected into an absolute position, with padding included in each dimension.
         *  If false, the index will be projected into a vis area position which does not include padding.
         *  Default false.
         * 
         * @returns The unprojected 2D position. For this projector, x = column and y = row. If the provided index doesn't project to a 
         *  valid position under the specified settings, undefined will be returned instead.
         */
        public unproject2d( index: number, outputAbsoluteGridPosition: boolean = false ): Zen.Vector2 {
            if ( index < 0 || index >= this._matrixSizeWithPadding ) {
                return undefined;
            }

            const position: Zen.Vector2 = Vector2.zero;
            position.x = Math.floor( index / this._matrix.paddedSize.y );
            position.y = ( index % this._matrix.paddedSize.y );

            // If it's not absolute we want the vis area position, so removed the values added by padding.
            if ( !outputAbsoluteGridPosition ) {
                position.x -= this._matrix.padding.x;
                position.y -= this._matrix.padding.y;
            }
            return position;
        }

        /**
         * Accepts an absolute cell index within the cells array and returns an unprojected 3D position in grid space. Whether or not the
         * returned position will be an absolute position is based on the provided "outputAbsoluteGridPosition" setting.
         * @param index The absolute cell index to unproject.
         * @param outputAbsoluteGridPosition (Optional) Indicates whether the passed cell index should be converted into an absolute 
         *  cell position or into a vis area position.
         *  If true, the index will be projected into an absolute position, with padding included in each dimension.
         *  If false, the index will be projected into a vis area position which does not include padding.
         *  Default false.
         *
         * @returns The unprojected 3D position. For this projector, x = column, y = row, and z = slice. If the provided index doesn't
         *  project to a valid position under the specified settings, undefined will be returned instead.
         */
        public unproject3d( index: number, outputAbsoluteGridPosition: boolean = false ): Zen.Vector3 {
            if ( index < 0 || index >= this._matrixSizeWithPadding ) {
                return undefined;
            }

            const position: Zen.Vector3 = Vector3.zero;

            // Account for depth then modulus so we can do x/y calculations as normal within the proper slice.
            const sliceSize = ( this._matrix.paddedSize.x * this._matrix.paddedSize.y );
            position.z = Math.floor( index / sliceSize );
            index %= sliceSize;

            position.x = Math.floor( index / this._matrix.paddedSize.y );
            position.y = ( index % this._matrix.paddedSize.y );

            // If it's not absolute we want the vis area position, so removed the values added by padding.
            if ( !outputAbsoluteGridPosition ) {
                position.subtract( this._matrix.padding );
            }
            return position;
        }
    }

    // Auto-register this factory product.

}