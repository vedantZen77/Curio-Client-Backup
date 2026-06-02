module Zen {

    /**
     * Represents a filter which applies a color shift (Red -> Blue and Blue -> Red) effect to a component.
     */
    export class PixiBGRShiftFilter extends PixiBaseColorMatrixFilter {

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).toBGR( this.multiply );
            super.apply();
        }
    }
}