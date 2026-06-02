module Zen {

    /**
     * Represents a filter which applies brightness to a component.
     */
    export class PixiBrightnessFilter extends PixiBaseColorMatrixFilter {
        private _brightness: number;

        /**
         * Creates a new brightness filter.
         * @param brightness The brightness to be applied via this filter.
         * @param multiply Indicates if the current matrix should be multiplied when this filter is applied.
         */
        public constructor( brightness: number, multiply?: boolean ) {
            super( multiply );
            this._brightness = brightness;
        }

        /**
         * Gets the brightness applied via this filter.
         */
        public get brightness(): number {
            return this._brightness;
        }

        /**
         * Sets the brightness to be applied via this filter.
         * @param value The brightness to be applied via this filter.
         */
        public set brightness( value: number ) {
            this._brightness = value;
            this._isDirty = true;
        }

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).brightness( this.brightness, this.multiply );
            super.apply();
        }
    }
}