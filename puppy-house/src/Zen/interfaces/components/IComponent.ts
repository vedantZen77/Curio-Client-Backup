/// <reference path="../../src/math/transform.ts" />
/// <reference path="../core/IGameObject.ts" />

module Zen {

    /**
     * Represents a component dictionary where the key is the name of the component
     * and the value is the template component to be cloned.
     */
    export type ComponentDictionary = Dictionary<ComponentDefinition>;

    /**
     * Game object component interface.
     */
    export interface IComponent extends IGameEntity {

        /**
         * The game object this component is attached to.
         */
        gameObject: IGameObject;

        /**
         * Indicates if changes have been made to this component.
         */
        readonly isDirty: boolean;

        /**
         * Returns the graphics adapter object for this component.
         */
        displayObject: IDisplayObject;

        // /**
        //  * The blend mode for this component. Default: NORMAL
        //  */
        // blendMode: BlendMode;

        /**
         * Indicates whether this component's sprite mask should be enabled.
         */
        spriteMaskEnabled: boolean;

        /**
         * The sprite mask component currently attached to this component.
         */
        spriteMaskComponent: ISpriteComponent;

        /**
         * The clipping object component currently attached to this component.
         */
        clippingObjectComponent: IClippingObjectComponent;

        /**
         * The displacement map component currently attached to this component.
         */
        displacementMapComponent: IDisplacementMapComponent;

        /**
         * The collection of filter components currently attached to this component.
         */
        filterComponents: IFilterComponent[];

        /**
         * Sets the clipping object of this component.
         * @param clippingObject The clipping object to be set for this component.
         */
        setClippingObject( clippingObject: IClippingObject ): void;

        /**
         * Adds the provided filter to this component.
         * @param filter The filter to be added.
         */
        addFilter( filter: IFilter ): void;

        /**
         * Removes the provided filter from this component.
         * @param filter The filter to be removed.
         */
        removeFilter( filter: IFilter ): void;

        /**
         * Returns the area which filters affect this component.
         */
        getFilterArea(): IShape;

        /**
         * Sets the area which filters affect for this component.
         * @param value The area which filters affect for this component.
         */
        setFilterArea( value: IShape ): void;

        /**
         * Returns the local bounding rectangle of this component.
         */
        getLocalBounds(): Rectangle;

        /**
         * Returns the world transform of this component.
         */
        getWorldTransform(): Transform;
        
    }
}
