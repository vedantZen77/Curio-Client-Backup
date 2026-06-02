module Maths {

    /**
     * Range from which a number can be derived
     */
    export class NumberRange {

        /**
         * Minimum value in the number range
         */
        private _min: number;

        /**
         * Maximum value of the number range
         */
        private _max: number;

        /**
         * @param min - Min value in range
         * @param max - Max value in range
         */
        public constructor( min: number, max?: number ) {
            this._min = min;
            this._max = ( Zen.Utilities.exists( max ) ? max : min );
        }

        /**
         * Accepts a number and performs a scalar multiplication on it
         * @param val - The number to multiply by
         */
        public multiply( val: number ): NumberRange {
            this._min *= val;
            this._max *= val;
            return this;
        }

        /** Returns the minimum value */
        public get min(): number {
            return this._min;
        }

        /** Returns the maximum value */
        public get max(): number {
            return this._max;
        }

        /**
         * Returns a random number
         */
        public getRandomNumber(): number {
            return this._min + ( Math.random() * ( this._max - this._min ) );
        }

        /**
         * Populates the range's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( Zen.Utilities.exists( jsonConfiguration.min ) ) {
                this._min = Number( jsonConfiguration.min );
            } else {
                throw new Zen.MissingConfigFieldError( this, "NumberRange", "min" );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.max ) ) {
                this._max = Number( jsonConfiguration.max );
            } else {
                this._max = this._min;
            }
        }
    }
}