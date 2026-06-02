module Zen {

    /**
     * Represents a filter which applies a black and white effect to a component.
     */
    export class PixiBlackAndWhiteFilter extends PixiBaseColorMatrixFilter {
        
        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).blackAndWhite( this.multiply );
            super.apply();
        }
    }
}