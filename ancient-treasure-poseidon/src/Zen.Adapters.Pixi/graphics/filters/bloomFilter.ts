/// <reference path="baseFilter.ts"/>
/// <reference path="../../../../node_modules/@pixi/filter-bloom/types.d.ts"/>

module Zen {

    /**
     * Bloom filter
     */
    export class PixiBloomFilter extends PixiBaseFilter {

        /**
         * Creates a BloomFilter.
         * @param blur The strength of the blur
         * @param quality The quality of the bloom
         */
        public constructor( blur: number, quality: number ) {
            super();

            this._internalFilter = new PIXI.filters.BloomFilter( blur, quality );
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

        /**
         * Returns strength of the blurX
         */
        public get blurX(): number {
            return this._internalFilter.blurX;
        }

        /**
         * Set strength of the blurX
         */
        public set blurX( value: number ) {
            this._internalFilter.blurX = value;
            this._isDirty = true;
        }

        /**
         * Returns strength of the blurY
         */
        public get blurY(): number {
            return this._internalFilter.blurY;
        }

        /**
         * Set strength of both the blurY
         */
        public set blurY( value: number ) {
            this._internalFilter.blurY = value;
            this._isDirty = true;
        }
    }

}
