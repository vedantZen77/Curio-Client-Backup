module Zen {

    /**
     * Represents a filter which applies a LSD effect to a component.
     */
    export class PixiLSDFilter extends PixiBaseColorMatrixFilter {

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).lsd( this.multiply );
            super.apply();
        }
    }
}