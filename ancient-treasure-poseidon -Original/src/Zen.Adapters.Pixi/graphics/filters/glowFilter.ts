/// <reference path="baseFilter.ts"/>
/// <reference path="../../../../node_modules/@pixi/filter-glow/types.d.ts"/>

module Zen {

    /**
     * The Glow filter
     */
    export class PixiGlowFilter extends PixiBaseFilter {

        /**
         * Creates a Glow Filter.
         * @param distance The distance of the glow. Make it 2 times more for resolution=2. It cant be changed after filter creation
         * @param outerStrength The strength of the glow outward from the edge of the sprite
         * @param innerStrength The strength of the glow inward from the edge of the sprite
         * @param color The color of the glow
         * @param quality A number between 0 and 1 that describes the quality of the glow.
         */
        public constructor( distance: number, outerStrength: number, innerStrength: number, color: number, quality: number ) {
            super();

            this._internalFilter = new PIXI.filters.GlowFilter( distance, outerStrength, innerStrength, color, quality );
        }

        /**
         * Return the color of the glow.
         */
        public get color(): number {
            return ( this._internalFilter as PIXI.filters.GlowFilter ).color;
        }

        /**
         * Set the color of the glow.
         */
        public set color( color: number ) {
            ( this._internalFilter as PIXI.filters.GlowFilter ).color = color;
            this._isDirty = true;
        }

        /**
         * Return the distance of the glow.
         */
        public get distance(): number {
            return ( this._internalFilter as PIXI.filters.GlowFilter ).distance;
        }

        /**
         * Set the distance of the glow.
         */
        public set distance( distance: number ) {
            ( this._internalFilter as PIXI.filters.GlowFilter ).distance = distance;
            this._isDirty = true;
        }

        /**
         * Return the outer strength of the glow.
         */
        public get outerStrength(): number {
            return ( this._internalFilter as PIXI.filters.GlowFilter ).outerStrength;
        }

        /**
         * Set the outer strength of the glow.
         */
        public set outerStrength( strength: number ) {
            ( this._internalFilter as PIXI.filters.GlowFilter ).outerStrength = strength;
            this._isDirty = true;
        }

        /**
         * Return the inner strength of the glow.
         */
        public get innerStrength(): number {
            return ( this._internalFilter as PIXI.filters.GlowFilter ).innerStrength;
        }

        /**
         * Set the inner strength of the glow.
         */
        public set innerStrength( strength: number ) {
            ( this._internalFilter as PIXI.filters.GlowFilter ).innerStrength = strength;
            this._isDirty = true;
        }
    }
}
