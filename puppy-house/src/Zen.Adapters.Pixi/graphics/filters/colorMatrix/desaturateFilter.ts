module Zen {

    /**
     * Represents a filter which applies a desaturate effect to a component.
     */
    export class PixiDesaturateFilter extends PixiBaseColorMatrixFilter {

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).desaturate( this.multiply );
            super.apply();
        }
    }
}