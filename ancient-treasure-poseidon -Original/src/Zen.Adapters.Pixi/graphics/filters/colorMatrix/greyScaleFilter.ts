module Zen {

    /**
     * Represents a filter which applies greyscale to a component.
     */
    export class PixiGreyScaleFilter extends PixiBaseColorMatrixFilter {
        private _scale: number;

        /**
         * Creates a new greyscale filter.
         * @param scale The scale of grey (0-1) to be applied via this filter, where 0 is black.
         * @param multiply Indicates if the current matrix should be multiplied when this filter is applied.
         */
        public constructor( scale: number, multiply?: boolean ) {
            super( multiply );
            this._scale = scale;
        }

        /**
         * Gets the scale of grey (0-1) to be applied via this filter, where 0 is black.
         */
        public get scale(): number {
            return this._scale;
        }

        /**
         * Sets the scale of grey (0-1) to be applied via this filter, where 0 is black.
         * @param value The scale of grey (0-1) to be applied via this filter, where 0 is black.
         */
        public set scale( value: number ) {
            this._scale = value;
            this._isDirty = true;
        }

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).greyscale( this.scale, this.multiply );
            super.apply();
        }
    }
}