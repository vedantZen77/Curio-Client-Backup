module Zen {

    /**
     * Represents a filter which functions as a sort of gradient map.
     * Based on the effect from PIXI.
     */
    export class PixiColorToneFilter extends PixiBaseColorMatrixFilter {
        private _desaturation: number;
        private _toned: number;
        private _lightColor: number;
        private _darkColor: number;

        /**
         * Creates a new color tone filter.
         * @param desaturation The amount to desaturate (0-1). Optional. Default: 0.2
         * @param toned Tone values (0-1). Optional. Default: 0.2.
         * @param lightColor The light color to use. Optional. Default: 0xFFe580
         * @param darkColor The dark color to use. Optional. Default: 0x33800
         * @param multiply Indicates if the current matrix should be multiplied when this filter is applied.
         */
        public constructor( desaturation: number = 0.2, toned: number = 0.15,
            lightColor: number = 0xFFE580, darkColor: number = 0x338000, multiply?: boolean ) {
            super( multiply );
            this._desaturation = desaturation;
            this._toned = toned;
            this._lightColor = lightColor;
            this._darkColor = darkColor;
        }

        /**
         * Gets the amount to desaturate (0-1).
         */
        public get desaturation(): number {
            return this._desaturation;
        }

        /**
         * Sets the amount to desaturate (0-1).
         * @param value The amount to desaturate (0-1).
         */
        public set desaturation( value: number ) {
            this._desaturation = value;
            this._isDirty = true;
        }

        /**
         * Gets the tone values (0-1).
         */
        public get toned(): number {
            return this._toned;
        }

        /**
         * Sets the tone values (0-1).
         * @param value The tone values (0-1).
         */
        public set toned( value: number ) {
            this._toned = value;
            this._isDirty = true;
        }

        /**
         * Gets the light color.
         */
        public get lightColor(): number {
            return this._lightColor;
        }

        /**
         * Sets the light color.
         * @param value The light color.
         */
        public set lightColor( value: number ) {
            this._lightColor = value;
            this._isDirty = true;
        }

        /**
         * Gets the dark color.
         */
        public get darkColor(): number {
            return this._darkColor;
        }

        /**
         * Sets the dark color.
         * @param value The dark color.
         */
        public set darkColor( value: number ) {
            this._darkColor = value;
            this._isDirty = true;
        }

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            let filter = this._internalFilter as PIXI.filters.ColorMatrixFilter;
            filter.colorTone( this._desaturation, this._toned, this._lightColor.toString(), this._darkColor.toString(), this.multiply );
            super.apply();
        }
    }
}