module Zen {

    /**
     * A specialized transform which includes skew.
     */
    export class SkewTransform extends Transform {

        private _skew: Zen.Vector3;

        /**
         * Creates a new instance of a skew transform.
         */
        public constructor() {
            super();
            this._skew = new Zen.Vector3( 0, 0, 0 );
        }
        /**
         * Clean up refs 
         * NOTE: Any object that calls setEventListener on position, rotation, scale or skew needs to call destroy
         * on this transform when it is destroyed
         */
        public destroy(): void {
            this._skew.destroy();
            this._skew = undefined;
            super.destroy();
        }

        /**
         * Gets the skew of this transform.
         */
        public get skew(): Zen.Vector3 {
            return this._skew;
        }

        /**
         * Sets the skew of this transform.
         * @param mode The skew of this transform.
         */
        public set skew( value: Zen.Vector3 ) {
            this._skew.setValues( value.x, value.y, value.z );
        }

        /**
         * Configures this transform from the provided JSON.
         * @param json The JSON to use during configuration.
         */
        public configureFromJSON( json: any ): void {
            super.configureFromJSON( json );

            if ( json.skew !== undefined ) {
                this.skew.copyFrom( json.skew as Zen.Vector3 );
            }
        }

        /**
         * Copies the values from the source transform to this transform. Returns true if this transform was updated; otherwise false.
         * @param source The source transform to copy values from.
         * @returns True if this transform was updated; otherwise false.
         */
        public copyFrom( source: Zen.Transform ): boolean {
            let hasBeenUpdated: boolean = super.copyFrom( source );

            if ( source instanceof SkewTransform ) {
                let sourceSkew = source as SkewTransform;
                if ( !this._skew.equals( sourceSkew.skew ) ) {
                    this._skew.copyFrom( sourceSkew.skew );
                    hasBeenUpdated = true;
                }
            }

            return hasBeenUpdated;
        }
    }
}