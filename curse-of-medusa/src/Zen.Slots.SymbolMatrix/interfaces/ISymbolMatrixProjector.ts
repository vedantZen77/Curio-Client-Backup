module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixProjector.
     */
    export interface ISymbolMatrixProjector extends Zen.IFactoryProduct, Zen.IDestroyable {

        /**
         * The name of this projector.
         */
        readonly name: string;

        /**
         * Accepts a 1D position in grid space and returns the projected cell index of the cell at that position. The returned
         * index will be the absolute index of that cell within the cells array.
         * @param position The position to project.
         * @param inputIsAbsolutePosition (Optional) Indicates if the provided position is an absolute position which already accounts 
         *  for padding.
         *  If true, the absolute position will be returned as-is, as the input position will correlate exactly with the output cell index.
         *  If false, it is treated as a vis area position and will have padding added to it accordingly. Default false.
         * 
         * @returns The projected cell index.
         */
        project( index: number, inputIsAbsolutePosition?: boolean ): number;

        /**
         * Accepts a 2D position in grid space and returns the projected cell index of the cell at that position. The returned
         * index will be the absolute index of that cell within the cells array.
         * @param x The x-coordinate of the cell whose absolute cell index will be returned.
         * @param y The y-coordinate of the cell whose absolute cell index will be returned.
         * @param inputIsAbsolutePosition (Optional) Indicates if the provided position is an absolute position which already accounts 
         *  for padding. If false, it is treated as a vis area position and will have padding added to it accordingly. Default false.
         * 
         * @returns The projected cell index.
         */
        project2d( x: number, y: number, inputIsAbsolutePosition?: boolean ): number;

        /**
         * Accepts a 3D position in grid space and returns the projected cell index of the cell at that position. The returned
         * index will be the absolute index of that cell within the cells array.
         * @param x The x-coordinate of the cell whose absolute cell index will be returned.
         * @param y The y-coordinate of the cell whose absolute cell index will be returned.
         * @param z The z-coordinate of the cell whose absolute cell index will be returned.
         * @param inputIsAbsolutePosition (Optional) Indicates if the provided position is an absolute position which already accounts 
         *  for padding. If false, it is treated as a vis area position and will have padding added to it accordingly. Default false.
         * 
         * @returns The projected cell index.
         */
        project3d( x: number, y: number, z: number, inputIsAbsolutePosition?: boolean ): number;

        /**
         * Accepts an absolute cell index within the cells array and returns an unprojected 1D position in grid space. Whether or not the
         * returned position will be an absolute position is based on the provided "outputAbsoluteGridPosition" setting.
         * @param index The absolute cell index to unproject.
         * @param outputAbsoluteGridPosition (Optional) Indicates whether the passed cell index should be converted into an absolute 
         *  cell position or into a vis area position.
         *  If true, the index will be returned as-is, as the input cell index will correlate exactly with the output position.
         *  If false, it is converted into a vis area position which does not account for padding. Default false.
         *
         * @returns The unprojected position.
         */
        unproject( index: number, outputAbsoluteGridPosition?: boolean ): number;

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
         * @returns The unprojected 2D position.
         */
        unproject2d( index: number, outputAbsoluteGridPosition?: boolean ): Zen.Vector2;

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
         * @returns The unprojected 3D position.
         */
        unproject3d( index: number, outputAbsoluteGridPosition?: boolean ): Zen.Vector3;
    }
}