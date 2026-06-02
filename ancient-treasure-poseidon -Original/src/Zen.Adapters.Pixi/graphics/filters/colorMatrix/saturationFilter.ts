module Zen {

    /**
     * Represents a filter which increases or decreases separation between colors on a component.
     */
    export class PixiSaturationFilter extends PixiBaseColorMatrixFilter {
        private _amount: number;

        /**
         * Creates a new saturation filter.
         * @param amount The amount in saturation to set (0-1).
         * @param multiply Indicates if the current matrix should be multiplied when this filter is applied.
         */
        public constructor( amount: number, multiply?: boolean ) {
            super( multiply );
            this._amount = amount;
        }

        /**
         * Gets the amount in contrast to set (0-1)
         */
        public get amount(): number {
            return this._amount;
        }

        /**
         * Sets the amount in contrast to set (0-1)
         * @param value The amount in contrast to set (0-1)
         */
        public set amount( value: number ) {
            this._amount = value;
            this._isDirty = true;
        }

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).saturate( this._amount, this.multiply );
            super.apply();
        }
    }
}