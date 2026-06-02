/// <reference path="IDisplayObject.ts" />
module Zen {

    /**
     * Screen clipping object interface.
     */
    export interface IClippingObject extends IDisplayObject, IAdapterObject {

        /**
         * An IShape describing the area to be masked (clipped).
         */
        mask: IShape;
    }
}
