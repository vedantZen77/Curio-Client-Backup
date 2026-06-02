module Zen {

    /**
     * Represents a filter which applies a negative (inverse of classic rgb matrix) effect to a component.
     */
    export class PixiNegaticeFilter extends PixiBaseColorMatrixFilter {

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).negative( this.multiply );
            super.apply();
        }
    }
}