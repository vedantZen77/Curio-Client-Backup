module Zen {

    /**
     * Represents a filter which applies a vintage effect to a component.
     */
    export class PixiVintageFilter extends PixiBaseColorMatrixFilter {

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).vintage( this.multiply );
            super.apply();
        }
    }
}