module Zen {

    /**
     * Represents a filter which applies a brown effect to a component.
     */
    export class PixiBrowniFilter extends PixiBaseColorMatrixFilter {

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).browni( this.multiply );
            super.apply();
        }
    }
}