module Zen {

    /**
     * Represents a filter which applies a night effect to a component.
     */
    export class PixiNightFilter extends PixiBaseColorMatrixFilter {
        private _intensity: number;

        /**
         * Creates a new night filter.
         * @param intensity The intensity of the night effect.
         * @param multiply Indicates if the current matrix should be multiplied when this filter is applied.
         */
        public constructor( intensity: number, multiply?: boolean ) {
            super( multiply );
            this._intensity = intensity;
        }

        /**
         * Gets the intensity of the night effect.
         */
        public get intensity(): number {
            return this._intensity;
        }

        /**
         * Sets the intensity of the night effect.
         * @param value The intensity of the night effect.
         */
        public set intensity( value: number ) {
            this._intensity = value;
            this._isDirty = true;
        }

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).night( this._intensity, this.multiply );
            super.apply();
        }
    }
}