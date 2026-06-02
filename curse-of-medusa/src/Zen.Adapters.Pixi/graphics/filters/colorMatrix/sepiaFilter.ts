module Zen {

    /**
     * Represents a filter which applies a sepia effect to a component.
     */
    export class PixiSepiaFilter extends PixiBaseColorMatrixFilter {

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).sepia( this.multiply );
            super.apply();
        }
    }
}