module Zen {

    /**
     * Represents a filter which applies a classic technicolor effect to a component.
     */
    export class PixiTechnicolorFilter extends PixiBaseColorMatrixFilter {

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).technicolor( this.multiply );
            super.apply();
        }
    }
}