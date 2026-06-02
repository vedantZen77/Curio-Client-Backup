/// <reference path="vector3.ts" />

module Zen {

    /**
     * Represents the basic transform of an object which includes position, rotation and scale components.
     */
    export class Transform implements IConfigurable {

        private _position: Zen.Vector3;
        private _rotation: Zen.Vector3;
        private _scale: Zen.Vector3;

        /**
         * Creates a new instance of a transform.
         * @param jsonConfiguration Optional. A JSON transform config to immediately pull data from.
         */
        public constructor( jsonConfiguration?: any ) {
            this._position = Zen.Vector3.zero;
            this._rotation = Zen.Vector3.zero;
            this._scale = Zen.Vector3.one;

            if ( jsonConfiguration ) {
                this.configureFromJSON( jsonConfiguration );
            }
        }

        /**
         * Clean up the transform, releasing all references.
         */
        public destroy(): void {
            this._position.destroy();
            this._rotation.destroy();
            this._scale.destroy();
            this._position = undefined;
            this._rotation = undefined;
            this._scale = undefined;
        }

        /**
         * Determines equality between this transform and the provided transform
         * @param transform The transform being checked against.
         * @returns True if the passed transform exists and has the same position, scale and rotation
         */
        public equals( transform: Transform ): boolean {
            return (
                Utilities.exists( transform ) &&
                ( transform.position.equals( this.position ) ) &&
                ( transform.scale.equals( this.scale ) ) &&
                ( transform.rotation.equals( this.rotation ) ) );
        }        

        /**
         * Gets the position component of this transform.
         */
        public get position(): Zen.Vector3 {
            return this._position;
        }

        /**
         * Sets the position of this transform.
         * @param value The position of this transform.
         */
        public set position( value: Zen.Vector3 ) {
            this._position.setValues( value.x, value.y, value.z );
        }

        /**
         * Gets the rotation of this transform.
         */
        public get rotation(): Zen.Vector3 {
            return this._rotation;
        }

        /**
         * Sets the rotation of this transform.
         * @param value The rotation of this transform.
         */
        public set rotation( value: Zen.Vector3 ) {
            this._rotation.setValues( value.x, value.y, value.z );
        }

        /**
         * Gets the scale of this transform.
         */
        public get scale(): Zen.Vector3 {
            return this._scale;
        }

        /**
         * Sets the scale of this transform.
         * @param value The scale of this transform.
         */
        public set scale( value: Zen.Vector3 ) {
            this._scale.setValues( value.x, value.y, value.z );
        }

        /**
         * Configures this transform from JSON.
         * @param json the raw JSON to configure from.
         */
        public configureFromJSON( json: any ): void {
            if ( json !== undefined ) {
                if ( json.position ) {
                    this.position.populateFromJson( json.position );
                }

                if ( json.rotation !== undefined ) {
                    this.rotation.populateFromJson( json.rotation );
                    this.rotation.multiplyScalar( NumberUtilities.PI_OVER_180 );
                }

                if ( json.scale !== undefined ) {
                    this.scale.populateFromJson( json.scale );
                }
            }
        }

        /**
         * Copies the values from the source transform to this transform. Returns true if this transform was updated; otherwise false.
         * @param source The source transform to copy values from.
         * @returns True if this transform was updated; otherwise false.
         */
        public copyFrom( source: Zen.Transform ): boolean {
            let hasBeenUpdated: boolean = false;

            if ( !source.position.equals( this.position ) ) {
                this.position.copyFrom( source.position );
                hasBeenUpdated = true;
            }

            if ( !source.rotation.equals( this.rotation ) ) {
                this.rotation.copyFrom( source.rotation );
                hasBeenUpdated = true;
            }

            if ( !source.scale.equals( this.scale ) ) {
                this.scale.copyFrom( source.scale );
                hasBeenUpdated = true;
            }

            return hasBeenUpdated;
        }

        /**
         * Makes and returns a new transform with this one's properties copied into it.
         * @returns The duplicate transform.
         */
        public clone(): Transform {
            const clone = new Transform();
            clone.copyFrom( this );
            return clone;
        }
    }
}
