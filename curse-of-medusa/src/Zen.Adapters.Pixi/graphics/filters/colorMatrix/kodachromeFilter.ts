module Zen {

    /**
     * Represents a filter which applies a kodachrome film effect to a component.
     */
    export class PixiKodachromeFilter extends PixiBaseColorMatrixFilter {

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).kodachrome( this.multiply );
            super.apply();
        }
    }
}