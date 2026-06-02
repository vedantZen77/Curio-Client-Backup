module Zen {

    /**
     * Represents a clipping object component.
     */
    export interface IClippingObjectComponent extends IComponent {

        /** The clipping object used in this component. */
        clippingObject: IClippingObject;

        /** The shape used in the clipping object. */
        mask: IShape;
    }
}