namespace Zen.PickBonus {

    /**
     * Handler for laying out pick items in explicitly configured positions.
     */
    export class PickBonusPositionedItemLayoutHandler extends Zen.BaseConfig implements IPickBonusItemLayoutHandler {

        /**
         * The transforms for each object by index.
         */
        public transforms: Zen.Transform[];

        /**
         * The layout type key used to denote this layout handler should be used.
         */
        public type: string = "pickItemPositioned";

        /**
         * Get the transform for an item at a given index. The items are laid out based on explicitly configured positions.
         * @param itemIndex The index of the item to be retrieved.
         * @param numberOfItems The number of items being laid out. May be used by certain layout handlers to
         *  calculate layout positions.
         * @returns The transform that the object at the given index should be placed.
         */
        public getTransformForIndex( index: number, numberOfItems: number ): Zen.Transform {
            return Zen.ArrayUtilities.getClampedElement( this.transforms, index );
        }

        /**
         * Loads in data for this layout handler.
         * @param params The parameters from which this handler should be populated.
         */
        public applyParams( params: any ): void {
            this.retrieveRequiredField( params, "transforms" );

            for ( let i = 0; i < this.transforms.length; i++ ) {
                this.transforms[i] = new Zen.Transform( this.transforms[i] );
            }
        }
    }

    Zen.Factory.register( PickBonusPositionedItemLayoutHandler, "pickItemPositioned" );
}