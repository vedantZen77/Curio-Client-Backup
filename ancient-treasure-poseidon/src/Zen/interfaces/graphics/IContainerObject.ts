/// <reference path="IDisplayObject.ts" />
module Zen {

    /**
     * Represents an empty, but drawable container interface used for a renderer.
     */
    export interface IContainerObject extends IDisplayObject, IAdapterObject {

        /**
         * The number of children contained in this container.
         */
        readonly childCount: number;

        /**
         * The parent container of this container.
         */
        readonly parent: IContainerObject;

        /**
         * Adds a display object as a child of this container.
         * @param child The child to be added.
         */
        addChild( child: IDisplayObject ): void;

        /**
         * Adds a display object as a child of this container at the specified index.
         * @param child The child to be added.
         * @param index Index to be added at.
         */
        addChildAt( child: IDisplayObject, index: number ): void;

        /**
         * Gets the child located at the specified index.
         * @param index The index to retrieve the child from.
         */
        getChildAt( index: number ): IDisplayObject;

        /**
         * Returns the index of the provided child.
         * @param child The child whose index to retrieve.
         */
        getChildIndex( child: IDisplayObject ): number;

        /**
         * Returns the first child that satisfies the provided condition.
         * @param condition The condition the child must satisfy.
         */
        findChild( condition: ( child: IDisplayObject ) => boolean ): IDisplayObject;

        /**
         * Returns all the children that satisfy the provided condition.
         * @param condition The condition the children must satisfy.
         */
        findChildren( condition: ( child: IDisplayObject ) => boolean ): IDisplayObject[];

        /**
         * Removes the provided child from this container.
         * @param child The child to be removed.
         */
        removeChild( child: IDisplayObject ): IDisplayObject;

        /**
         * Removes the child located at the specified index.
         * @param index The index of the child to be removed.
         */
        removeChildAt( index: number ): IDisplayObject;

        /**
         * Removes children in the provided range.
         * @param beginIndex The first index to remove.
         * @param endIndex The last index to remove.
         */
        removeChildren( beginIndex?: number, endIndex?: number ): void;

        /**
         * Sets the index of the provided child to the index provided.
         * @param child The child whose index will be set.
         * @param index The index to be set.
         */
        setChildIndex( child: IDisplayObject, index: number ): void;

        /**
         * Sets the parent of this container.
         * @param container The container to be set as the parent of this container.
         */
        setParent( container: IContainerObject ): IContainerObject;

        /**
         * Sorts this children in this container using the provided sort function.
         * @param sortFunc The sort function to be used to sort the children of this container.
         */
        sortChildren( sortFunc: Function ): void;
    }
}
