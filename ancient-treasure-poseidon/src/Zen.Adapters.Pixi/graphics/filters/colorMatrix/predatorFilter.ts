module Zen {

    /**
     * Represents a filter which applies a predator effect to a component.
     * Based on the predator effect from PIXI.
     */
    export class PixiPredatorFilter extends PixiBaseColorMatrixFilter {
        private _amount: number;

        /**
         * Creates a new predator filter.
         * @param amount The amount the predator feels his future victim (0-1).
         * @param multiply Indicates if the current matrix should be multiplied when this filter is applied.
         */
        public constructor( amount: number, multiply?: boolean ) {
            super( multiply );
            this._amount = amount;
        }

        /**
         * Gets the amount the predator feels his future victim (0-1)
         */
        public get amount(): number {
            return this._amount;
        }

        /**
         * Sets the amount the predator feels his future victim (0-1)
         * @param value The amount the predator feels his future victim (0-1)
         */
        public set amount( value: number ) {
            this._amount = value;
            this._isDirty = true;
        }

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).predator( this._amount, this.multiply );
            super.apply();
        }
    }
}