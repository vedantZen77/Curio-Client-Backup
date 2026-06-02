/// <reference path="baseFilter.ts"/>

module Zen {

    /**
     * Blur filter 
     */
    export class PixiBlurFilter extends PixiBaseFilter {

        /**
         * Creates a Blur Filter.
         * @param blur The blur amount
         * @param quality The quality of the blur
         */
        public constructor( blur: number, quality: number ) {
            super();

            this._internalFilter = new PIXI.filters.BlurFilter( blur, quality );
        }

        /**
         * Returns strength of the blur
         */
        public get blur(): number {
            return this._internalFilter.blur;
        }

        /**
         * Set strength of the blur
         */
        public set blur( value: number ) {
            this._internalFilter.blur = value;
            this._isDirty = true;
        }
    }
}
