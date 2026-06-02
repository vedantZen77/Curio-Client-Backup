module Zen {

    /**
     * Represents a filter which applies a polaroid effect to a component.
     */
    export class PixiPolaroidFilter extends PixiBaseColorMatrixFilter {

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).polaroid( this.multiply );
            super.apply();
        }
    }
}