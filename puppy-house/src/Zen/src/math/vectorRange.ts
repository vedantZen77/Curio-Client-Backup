module Maths {
    
    /**
     *  Range between which a vector is defined
     */
    export class VectorRange {

        /**
         * The minimum value for the range
         */
        private _min: Zen.Vector3;

        /**
         * The maximum value for the range
         */
        private _max: Zen.Vector3;

        /**
         * @param min - Min value of range
         * @param max - Max value of range
         */
        public constructor( min: Zen.Vector3, max?: Zen.Vector3 ) {
            this._min = min.clone();
            this._max = ( Zen.Utilities.exists( max ) ? max.clone() : min.clone() );
        }

        /**
         *  Accepts a number and performs a scalar multiplication on it
         * @param val - The number to multiply by
         */
        public multiply( val: number ): VectorRange {
            this._min.multiplyScalar( val );
            this._max.multiplyScalar( val );
            return this;
        }

        /**
         * Returns a random 3d vector
         */
        public getRandomVector(): Zen.Vector3 {
            let vec: Zen.Vector3 = new Zen.Vector3( 0, 0, 0 );
            vec.x = this._min.x + ( Math.random() * ( this._max.x - this._min.x ) );
            vec.y = this._min.y + ( Math.random() * ( this._max.y - this._min.y ) );
            vec.z = this._min.z + ( Math.random() * ( this._max.z - this._min.z ) );
            return vec;
        }
    }
}