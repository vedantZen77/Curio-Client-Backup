namespace Zen.PickBonus {

    /**
     * Handler for laying out pick items in a grid, prioritizing by index left-to-right then top-to-bottom.
     */
    export class PickBonusGridItemLayoutHandler extends Zen.BaseConfig implements IPickBonusItemLayoutHandler {

        /**
         * The layout type key used to denote this layout handler should be used.
         */
        public type: string = "pickItemGrid";

        /**
         * The number of items to display per row in the pick item grid.
         */
        public itemsPerRow: number;

        /**
         * The size each item should consume when laid out in the pick item grid.
         */
        public gridCellSize: Zen.Vector2;

        /**
         * The padding to place between each item in each dimension.
         * Padding will not be placed before the first nor after the last item in each row/column.
         */
        public gridPadding: Zen.Vector2;

        /**
         * (Optional) The offset to apply to every other row. Defaults to Vector2.zero (no offset).
         */
        public alternatingRowOffset: Zen.Vector2;

        /**
         * (Optional) The offset to apply to every other column. Defaults to Vector2.zero (no offset).
         */
        public alternatingColumnOffset: Zen.Vector2;

        /**
         * Get the transform for an item at a given index. The items are laid out by index left-to-right then top-to-bottom.
         * @param itemIndex The index of the item to be retrieved.
         * @param numberOfItems The number of items being laid out. May be used by certain layout handlers to
         *  calculate layout positions.
         * @returns The transform that the object at the given index should be placed.
         */
        public getTransformForIndex( itemIndex: number, numberOfItems: number ): Zen.Transform {
            const columnNumber = ( itemIndex % this.itemsPerRow );
            const rowNumber = Math.floor( itemIndex / this.itemsPerRow );

            const xPadding = ( columnNumber * this.gridPadding.x );
            const yPadding = ( rowNumber * this.gridPadding.y );

            const position = new Zen.Vector2(
                ( columnNumber * this.gridCellSize.x ) + xPadding,
                ( rowNumber * this.gridCellSize.y ) + yPadding
            );

            if ( ( columnNumber % 2 ) !== 0 ) {
                position.add( this.alternatingColumnOffset );
            }
            if ( ( rowNumber % 2 ) !== 0 ) {
                position.add( this.alternatingRowOffset );
            }

            return new Zen.Transform( { position } );
        }

        /**
         * Loads in data for this layout handler.
         * @param params The parameters from which this handler should be populated.
         */
        public applyParams( params: any ): void {
            this.retrieveRequiredFields( params, ["itemsPerRow"] );
            this.verifyRequiredFields( params, ["gridCellSize", "gridPadding"] );

            this.gridCellSize = Zen.Vector2.fromJson( params.gridCellSize );
            this.gridPadding = Zen.Vector2.fromJson( params.gridPadding );

            this.alternatingRowOffset = Zen.Vector2.fromJson( params.alternatingRowOffset ?? {} );
            this.alternatingColumnOffset = Zen.Vector2.fromJson( params.alternatingColumnOffset ?? {} );
        }
    }

    Zen.Factory.register( PickBonusGridItemLayoutHandler, "pickItemGrid" );
}