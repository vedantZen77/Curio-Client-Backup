/// <reference path="IDisplayObject.ts" />
/// <reference path="ITexture.ts" />

module Zen {

    /**
     * NineSlicePlane interface.
     */
    export interface INineSlicePlane extends IDisplayObject, IAdapterObject {

        /**
         * The texture to use on the NineSlicePlane.
         */
        texture: ITexture;

        /**
         * Size of the left vertical bar (A)
         */
        left: number;

        /**
         * Size of the top horizontal bar (C)
         */
        top: number;

        /**
         * Size of the right vertical bar (B)
         */
        right: number;

        /**
         * Size of the bottom horizontal bar (D)
         */
        bottom: number;
    }
}