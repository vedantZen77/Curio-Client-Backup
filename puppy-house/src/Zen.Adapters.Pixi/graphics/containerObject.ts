module Zen {

    /**
     * Container class implementation.
     * This is an adapter object for PIXIObjectContainer - a Zen extension to the PIXIContainer class.
     * It can be constructed by passing a reference to an existing PIXIContainer derived object
     * Or a new PIXIObjectContainer will be created if nothing is passed to the constructor.
     */
    export class PixiContainerObject extends BaseContainerObject {

        /** A type-casted copy of this._internal. */
        protected _internalContainer: PIXI.Container;

        /**
         * Creates a new container object.
         */
        public constructor( dispObj?: any ) {
            if ( !Utilities.exists( dispObj ) ) {
                dispObj = new PIXI.Container();
            }
            super( dispObj );
            this._internalContainer = dispObj;
        }

        /**
         * Releases resources held by this container.
         */
        public destroy(): void {
            if ( this._internalContainer !== undefined ) {
                this._internalContainer.removeChildren();
                this._internalContainer = undefined;
            }

            super.destroy();
        }

        /**
         * Returns the parent of the container object.
         */
        public get parent(): IContainerObject {
            let parentObj = this._internalContainer.parent;
            if ( parentObj ) {
                return new PixiContainerObject( parentObj );
            }
            return undefined;
        }

        /**
         * Returns the number of children that have been added to this container.
         */
        public get childCount(): number {
            return this._internalContainer.children.length;
        }

        /**
         * Adds a display object as a child of this container.
         * @param child The child to be added.
         */
        public addChild( child: IDisplayObject ): void {
            if ( child ) {

                if ( this.renderer !== undefined ) {
                    child.renderer = this.renderer;
                }
                this._internalContainer.addChild( child.internalData as PIXI.DisplayObject );
                // this.internalContainer.addChild( child.internalData as PIXI.DisplayObject );
            }
        }

        /**
         * Adds a display object as a child of this container at the specified index.
         * @param child The child to be added.
         * @param index Index to be added at.
         */
        public addChildAt( child: IDisplayObject, index: number ): void {
            if ( child ) {

                if ( this.renderer !== undefined ) {
                    child.renderer = this.renderer;
                }
                this._internalContainer.addChildAt( child.internalData as PIXI.DisplayObject, index );
                // this.internalContainer.addChildAt( child.internalData as PIXI.DisplayObject, index );
            }
        }

        /**
         * Gets the child located at the specified index.
         * @param index The index to retrieve the child from.
         */
        public getChildAt( index: number ): IDisplayObject {
            let dispObj = this._internalContainer.getChildAt( index );
            if ( dispObj ) {
                return new PixiContainerObject( dispObj );
            }
            return undefined;
        }

        /**
         * Returns the index of the provided child.
         * @param child The child whose index to retrieve.
         */
        public getChildIndex( child: IDisplayObject ): number {
            return this._internalContainer.getChildIndex( child.internalData as PIXI.DisplayObject );
        }

        /**
         * Removes the provided child from this container.
         * @param child The child to be removed.
         */
        public removeChild( child: IDisplayObject ): IDisplayObject {
            let dispObj = this._internalContainer.removeChild( child.internalData as PIXI.DisplayObject );
            if ( dispObj ) {
                return new PixiContainerObject( dispObj );
            }
            return undefined;
        }

        /**
         * Removes the child located at the specified index.
         * @param index The index of the child to be removed.
         */
        public removeChildAt( index: number ): IDisplayObject {
            let dispObj = this._internalContainer.removeChildAt( index );
            if ( dispObj ) {
                return new PixiContainerObject( dispObj );
            }
            return undefined;
        }

        /**
         * Removes children in the provided range.
         * @param beginIndex The first index to remove.
         * @param endIndex The last index to remove.
         */
        public removeChildren( beginIndex?: number, endIndex?: number ): void {
            this._internalContainer.removeChildren( beginIndex, endIndex );
        }

        /**
         * Sets the index of the provided child to the index provided.
         * @param child The child whose index will be set.
         * @param index The index to be set.
         */
        public setChildIndex( child: IDisplayObject, index: number ): void {
            this._internalContainer.setChildIndex( child.internalData as PIXI.DisplayObject, index );
        }

        /**
         * Sets the parent of this container.
         * @param container The container to be set as the parent of this container.
         */
        public setParent( container: IContainerObject ): IContainerObject {

            let contObj = this._internalContainer.setParent( container.internalData as PIXI.Container );
            if ( contObj ) {
                return new PixiContainerObject( contObj );
            }
            return undefined;
        }

        /**
         * Sorts this children in this container using the provided sort function.
         * @param sortFunc The sort function to be used to sort the children of this container.
         */
        public sortChildren( sortFunc: Function ): void {
            if ( sortFunc && ( this._internalContainer !== undefined ) ) {
                this._internalContainer.children.sort( sortFunc as ( ( a: PIXI.DisplayObject, b: PIXI.DisplayObject ) => number ) );
            }
        }

        /**
         * Returns a rectangle containing the screen bounds of the container object adapter
         * translated into a Zen Rectangle.
         */
        public getAdapterBounds(): Rectangle {
            let bounds: PIXI.Rectangle = ( this._internalContainer as PIXI.Container ).getBounds();
            return new Rectangle( new Vector3( bounds.left, bounds.top, 0 ), new Vector3( bounds.width, bounds.height, 0 ) );
        }

        /**
         * Returns a rectangle containing the local screen bounds of the container object adapter
         * translated into a Zen Rectangle.
         */
        public getAdapterLocalBounds(): Rectangle {
            let bounds: PIXI.Rectangle = ( this._internalContainer as PIXI.Container ).getLocalBounds();
            return new Rectangle( new Vector3( bounds.left, bounds.top, 0 ), new Vector3( bounds.width, bounds.height, 0 ) );
        }
    }
}