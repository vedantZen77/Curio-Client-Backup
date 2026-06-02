namespace Zen.PickBonus {

    /**
     * The interface for a layout handler which can handle laying out pick items for a {@link PickBonusManager}.
     * As a factory product, these are created by the pick bonus manager via the factory pattern upon instantiation.
     */
    export interface IPickBonusItemLayoutHandler extends Zen.IFactoryProduct {

        /**
         * Called by pick managers while laying out their items to retrieve the transform of items by index.
         * @param index The index of the item being laid out.
         * @param numberOfItems The number of items being laid out. May be used by certain layout handlers to
         *  calculate layout positions.
         * @returns The transform that the object at the given index should be placed.
         */
        getTransformForIndex( index: number, numberOfItems: number ): Zen.Transform;
    }
}