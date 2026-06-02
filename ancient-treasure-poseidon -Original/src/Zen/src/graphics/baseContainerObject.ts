/// <reference path="baseDisplayObject.ts" />
module Zen {

    /**
     * A base container class from which all adapter-specific containers should
     * be inherited.
     */
    export abstract class BaseContainerObject extends BaseDisplayObject implements IContainerObject {

        /**
         * The number of children contained in this container.
         */
        public abstract get childCount(): number;

        /**
         * The parent container of this container.
         */
        public abstract get parent(): IContainerObject;

        /**
         * Adds a display object as a child of this container.
         * @param child The child to be added.
         */
        public abstract addChild( child: IDisplayObject ): void;

        /**
         * Adds a display object as a child of this container at the specified index.
         * @param child The child to be added.
         * @param index Index to be added at.
         */
        public abstract addChildAt( child: IDisplayObject, index: number ): void;

        /**
         * Gets the child located at the specified index.
         * @param index The index to retrieve the child from.
         */
        public abstract getChildAt( index: number ): IDisplayObject;

        /**
         * Returns the index of the provided child.
         * @param child The child whose index to retrieve.
         */
        public abstract getChildIndex( child: IDisplayObject ): number;

        /**
         * Returns the first child that satisfies the provided condition.
         * @param condition The condition the child must satisfy.
         */
        public findChild( condition: ( child: IDisplayObject ) => boolean ): IDisplayObject {
            for ( let i = 0; i < this.childCount; ++i ) {
                const child = this.getChildAt( i );
                if ( condition( child ) ) {
                    return child;
                }
            }
            return undefined;
        }

        /**
         * Returns all the children that satisfy the provided condition.
         * @param condition The condition the children must satisfy.
         */
        public findChildren( condition: ( child: IDisplayObject ) => boolean ): IDisplayObject[] {
            const children: IDisplayObject[] = [];

            for ( let i = 0; i < this.childCount; ++i ) {
                const child = this.getChildAt( i );
                if ( condition( child ) ) {
                    children.push( child );
                }
            }

            return children;
        }

        /**
         * Removes the provided child from this container.
         * @param child The child to be removed.
         */
        public abstract removeChild( child: IDisplayObject ): IDisplayObject;

        /**
         * Removes the child located at the specified index.
         * @param index The index of the child to be removed.
         */
        public abstract removeChildAt( index: number ): IDisplayObject;

        /**
         * Removes children in the provided range.
         * @param beginIndex The first index to remove.
         * @param endIndex The last index to remove.
         */
        public abstract removeChildren( beginIndex?: number, endIndex?: number ): void;

        /**
         * Sets the index of the provided child to the index provided.
         * @param child The child whose index will be set.
         * @param index The index to be set.
         */
        public abstract setChildIndex( child: IDisplayObject, index: number ): void;

        /**
         * Sets the parent of this container.
         * @param container The container to be set as the parent of this container.
         */
        public abstract setParent( container: IContainerObject ): IContainerObject;

        /**
         * Sorts this children in this container using the provided sort function.
         * @param sortFunc The sort function to be used to sort the children of this container.
         */
        public abstract sortChildren( sortFunc: Function ): void;
    }
}