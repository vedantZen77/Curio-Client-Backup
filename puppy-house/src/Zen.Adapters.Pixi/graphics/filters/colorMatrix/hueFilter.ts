module Zen {

    /**
     * Represents a filter which applies hue to a component.
     */
    export class PixiHueFilter extends PixiBaseColorMatrixFilter {
        private _rotation: number;

        /**
         * Creates a new hue filter.
         * @param rotation The rotation in degrees to set.
         * @param multiply Indicates if the current matrix should be multiplied when this filter is applied.
         */
        public constructor( rotation: number, multiply?: boolean ) {
            super( multiply );
            this._rotation = rotation;
        }

        /**
         * Gets the rotation in degrees to set.
         */
        public get rotation(): number {
            return this._rotation;
        }

        /**
         * Sets the rotation in degrees to set.
         * @param value The rotation in degrees to set.
         */
        public set rotation( value: number ) {
            this._rotation = value;
            this._isDirty = true;
        }

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).hue( this.rotation, this.multiply );
            super.apply();
        }
    }
}