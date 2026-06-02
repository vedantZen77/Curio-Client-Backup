namespace Zen.PickBonus {

    /**
     * The interface for a pick bonus handler which can handle pick results for a {@link PickBonusManager}.
     * As a factory product, these are created by the pick bonus manager via the factory pattern upon instantiation.
     */
    export interface IPickBonusPickHandler extends Zen.IFactoryProduct {

        /**
         * The signal that will be emitted from when this handler completes.
         * The manager considers a pick to be done once all handlers emit their completion.
         */
        onPickHandlingComplete: Zen.BaseSignal;

        /**
         * Called by pick managers when a new pick bonus is started, meaning the items have been generated.
         * Items will not be pickable until the bonus is activated (see {@link onActivate}).
         * @param items The items which are a part of the activating pick bonus.
         */
        onStart?( items: PickBonusItem[] ): void;

        /**
         * Called by pick managers when a pick bonus is activated, allowing items to be picked.
         * @param items The items which are a part of the activating pick bonus.
         */
        onActivate?( items: PickBonusItem[] ): void;

        /**
         * Called by pick managers when one of their items should be reset to its default, unselected state.
         * This is called after each pick bonus completes and the picks are being hidden.
         * @param item The item whose state should be set.
         */
        onReset( item: PickBonusItem ): void;

        /**
         * (Optional) Called by pick managers when one of their items is hovered over. This will be called regardless of the
         * item's current state, so it is up to the handler to check if it wants to handle the item based on its current state.
         * @param item The item which was hovered over.
         */
        onOver?( item: PickBonusItem ): void;

        /**
         * (Optional) Called by pick managers when the user hovers off of a pick item. This will be called regardless of the
         * item's current state, so it is up to the handler to check if it wants to handle the item based on its current state.
         * @param item The item which was hovered off of.
         */
        onOut?( item: PickBonusItem ): void;

        /**
         * Called by pick managers when one of their items is pressed down. This will be called regardless of the
         * item's current state, so it is up to the handler to check if it wants to handle the item based on its current state.
         * @param item The item which was pressed.
         */
        onDown?( item: PickBonusItem ): void;

        /**
         * Called by pick managers when one of their items is selected for pick, right before the pick request is sent.
         * This can effectively be considered the "onUp" for purposes of treating it like a UI interaction.
         * @param item The game object representing the item that was selected to be picked.
         * @param pickMethod The method utilized for picking this item.
         */
        onPrePick( item: PickBonusItem, pickMethod: PickBonusPickMethod ): void;

        /**
         * Called by pick managers when one of their items is successfully picked, after the server response comes in.
         * @param item The game object representing the item that was successfully picked.
         * @param pick The resulting pick data, parsed from the server response.
         * @param immediate (Optional) Whether or not to immediately snap to the picked state on the target item.
         *  This will be 'true' on refresh. The way in which this is utilized is up to each pick handler.
         */
        onPick( item: PickBonusItem, pick: Zen.Slots.IBonusPick, immediate?: boolean ): void;

        /**
         * Called by pick managers when their pick bonus is complete.
         * @param items The item which were a part of the completing pick bonus.
         */
        onComplete?( items: PickBonusItem[] ): void;
    }
}