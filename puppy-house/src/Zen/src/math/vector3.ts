module Zen {

    /**
     * Defines a vector with 3 components.  Call destroy on this if you own a copy.
     */
    export class Vector3 {

        private _x: number;
        private _y: number;
        private _z: number;
        private _propertyChangeSignal: BaseSignal;

        /**
         * Indicates whether changes to this object should trigger notifications. Default: true
         */
        public eventsEnabled: boolean = true;

        /**
         * Creates a new instance of a Vector3.
         * @param x Initial x component of this Vector3
         * @param y Initial y component of this Vector3
         * @param z Initial z component of this Vector3
         */
        public constructor( x: number, y: number, z: number ) {
            const components = [x, y, z];
            for ( let value of components ) {
                if ( !Utilities.exists( value ) ) {
                    value = 0;
                }
                if ( !Vector3.isValidVectorValue( value ) ) {
                    throw new Error( "Vector3::constructor() - can't create vector with invalid component value: " + value );
                }
            }
            this._x = x;
            this._y = y;
            this._z = z;
        }

        /**
         * Clean up event listener
         */
        public destroy(): void {
            if ( this._propertyChangeSignal !== undefined ) {
                this._propertyChangeSignal.destroy();
                this._propertyChangeSignal = undefined;
            }
        }

        /**
         * Returns a new Vector3 with all zero values.
         * @returns Vector3
         */
        public static get zero(): Vector3 {
            return new Vector3( 0, 0, 0 );
        }

        /**
         * Returns a new Vector3 initialized with all values set to 1.
         * @returns Vector3
         */
        public static get one(): Vector3 {
            return new Vector3( 1, 1, 1 );
        }

        /**
         * Retuns the x component of this Vector3.
         * @returns number 
         */
        public get x(): number {
            return this._x;
        }

        /**
         * Sets the x component of this Vector3.
         * @param value The new x value.
         */
        public set x( value: number ) {
            this.setX( value );
        }

        /**
         * Returns the y component of this Vector3.
         * @returns number
         */
        public get y(): number {
            return this._y;
        }

        /**
         * Sets the y component of this Vector3.
         * @param value The new y value.
         */
        public set y( value: number ) {
            this.setY( value );
        }

        /**
         * Returns the z component of this Vector3.
         * @returns number
         */
        public get z(): number {
            return this._z;
        }

        /**
         * Sets the z component of this Vector3.
         * @param value The new z value.
         */
        public set z( value: number ) {
            this.setZ( value );
        }

        /**
         * Creates a new vector 3 from the provided JSON object.
         * @param jsonObj The JSON object from which to create the vector 3.
         * @param defaultFromOne Optional. Indicates whether or not the vector should default its elements to one. Default: false.
         * @returns A new vector with its component values filled in from the provided JSON object.
         */
        public static fromJson( jsonObj: any, defaultFromOne: boolean = false ): Vector3 {
            let point: Zen.Vector3 = Vector3.zero;
            if ( defaultFromOne ) {
                point = Vector3.one;
            }

            point.populateFromJson( jsonObj );
            return point;
        }

        /**
         * Creates and returns a new Vector3 from the provided Vector2.
         * The Z element is defaulted to 0.
         * @param v The vector to to create from.
         */
        public static fromVector2( v: Vector2 ): Vector3 {
            return new Vector3( v.x, v.y, 0 );
        }

        /**
         * Creates and returns a new Vector2 from this Vector3, essentially truncating the Z element.
         */
        public toVector2(): Vector2 {
            return new Vector2( this._x, this._y );
        }

        /**
         * Populates this vector 3 from the provided JSON object.
         * @param jsonObj The JSON object from which to populate this vector 3.
         * @returns This vector after being populated from the given config.
         */
        public populateFromJson( jsonObj: any ): Vector3 {
            if ( jsonObj.x !== undefined ) {
                this.x = jsonObj.x;
            } else if ( jsonObj.X !== undefined ) {
                this.x = jsonObj.X;
            } else if ( jsonObj.width !== undefined ) {
                this.x = jsonObj.width;
            }

            if ( jsonObj.y !== undefined ) {
                this.y = jsonObj.y;
            } else if ( jsonObj.Y !== undefined ) {
                this.y = jsonObj.Y;
            } else if ( jsonObj.height !== undefined ) {
                this.y = jsonObj.height;
            }

            if ( jsonObj.z !== undefined ) {
                this.z = jsonObj.z;
            } else if ( jsonObj.Z !== undefined ) {
                this.z = jsonObj.Z;
            } else if ( jsonObj.depth !== undefined ) {
                this.z = jsonObj.depth;
            }

            return this;
        }

        /**
         * Sets an event listener for this Vector3 when it is changed.
         * NOTE: If an object uses this, it will need to call destroy() on this vector3 during its own destruction
         * @param eventListener Event listener to be set.
         */
        public addEventListener( eventListener: VectorEventListener ): void {
            if ( this._propertyChangeSignal === undefined ) {
                this._propertyChangeSignal = new BaseSignal();
            }
            this._propertyChangeSignal.registerListener( this, eventListener );
        }

        /**
         * Sets the component values for this Vector3.
         * @param x The new x component value for this Vector3.
         * @param y The new y component value for this Vector3.
         * @param z The new z component value for this Vector3.
         * @param triggerEvents Optional. Whether or not the event listener should be triggered for this value change. Default true.
         * @returns This vector with the new x, y, and z values.
         */
        public setValues( x: number, y: number, z: number, triggerEvents: boolean = true ): Vector3 {
            const components = [x, y, z];
            for ( let value of components ) {
                if ( !Vector3.isValidVectorValue( value ) ) {
                    throw new Error( "Vector3::setValues() - can't set invalid component value: " + value );
                }
            }

            const changed: boolean = ( x !== this._x || y !== this._y || z !== this._z );
            const oldVector = this.clone();

            this._x = x;
            this._y = y;
            this._z = z;

            if ( changed && triggerEvents ) {
                this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );
            }

            return this;
        }

        /**
         * Returns an object containing the x, y, and z components of the vector.
         * Useful for providing the target of a Tween
         */
        public getObjectWithComponents() {
            return { x: this.x, y: this.y, z: this.z };
        }

        /**
         * Sets the x component of this Vector3.
         * @param value The new x value.
         * @param triggerEvents Optional. Whether or not the event listener should be triggered for this value change. Default true.
         * @returns This vector with the new x value.
         */
        public setX( value: number, triggerEvents: boolean = true ): Vector3 {
            if ( value !== this._x && Vector3.isValidVectorValue( value ) ) {
                const oldX: number = this._x;
                this._x = value;
                if ( triggerEvents ) {
                    this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_X, oldX, this._x );
                }
            }

            return this;
        }

        /**
         * Sets the y component of this Vector3.
         * @param value The new y value.
         * @param triggerEvents Optional. Whether or not the event listener should be triggered for this value change. Default true.
         * @returns This vector with the new y value.
         */
        public setY( value: number, triggerEvents: boolean = true ): Vector3 {
            if ( value !== this._y && Vector3.isValidVectorValue( value ) ) {
                const oldY: number = this._y;
                this._y = value;
                if ( triggerEvents ) {
                    this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_Y, oldY, this._y );
                }
            }

            return this;
        }

        /**
         * Sets the z component of this Vector3.
         * @param value The new z value.
         * @param triggerEvents Optional. Whether or not the event listener should be triggered for this value change. Default true.
         * @returns This vector with the new z value.
         */
        public setZ( value: number, triggerEvents: boolean = true ): Vector3 {
            if ( value !== this._z && Vector3.isValidVectorValue( value ) ) {
                const oldZ: number = this._z;
                this._z = value;
                if ( triggerEvents ) {
                    this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_Z, oldZ, this._z );
                }
            }

            return this;
        }

        /**
         * Clones this Vector3.
         * @returns A new vector with the same x, y, and z values as this one.
         */
        public clone(): Vector3 {
            return new Vector3( this._x, this._y, this._z );
        }

        /**
         * Copies the values from the provided Vector3 to this one.
         * @param v The Vector3 to be copied from.
         * @param triggerEvents Optional. Whether or not the event listener should be triggered for this value change. Default true.
         * @returns This vector after having the provided vector's values copied over.
         */
        public copyFrom( v: Vector3, triggerEvents: boolean = true ): Vector3 {
            const oldVector = this.clone();
            this._x = v.x;
            this._y = v.y;
            this._z = v.z;

            if ( triggerEvents ) {
                this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );
            }

            return this;
        }

        /**
         * Adds the provided vector to this one.
         * @param v The vector to add.
         * @param triggerEvents Optional. Whether or not the event listener should be triggered for this value change. Default true.
         * @returns This vector after having the provided vector added to it.
         */
        public add( v: Vector3 ): Vector3 {
            const oldVector = this.clone();
            this._x += v.x;
            this._y += v.y;
            this._z += v.z;

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Adds the two vectors and returns the sum.  Neither input vector is changed.
         * @param v1 The vector to add.
         * @param v2 The vector to add.
         * @returns The sum of the vectors.
         */
        public static add( v1: Vector3, v2: Vector3 ): Vector3 {
            return new Vector3( v1.x + v2.x, v1.y + v2.y, v1.z + v2.z );
        }

        /**
         * Subtracts the provided vector from this vector.
         * @param v The vector to subtracted from.
         * @returns This vector after having the provided vector subtracted from it.
         */
        public subtract( v: Vector3 ): Vector3 {
            const oldVector = this.clone();
            this._x -= v.x;
            this._y -= v.y;
            this._z -= v.z;

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Subtracts the two vectors and returns the difference.  Neither input vector is changed.
         * @param v1 The vector to subtract from.
         * @param v2 The vector to subtract.
         * @returns The difference of the vectors.
         */
        public static subtract( v1: Vector3, v2: Vector3 ): Vector3 {
            return new Vector3( v1.x - v2.x, v1.y - v2.y, v1.z - v2.z );
        }

        /**
         * Multiplies this vector by the provided vector.
         * @param v The vector to multiply against.
         * @returns This vector after being multiplied by the provided vector.
         */
        public multiply( v: Vector3 ): Vector3 {
            const oldVector = this.clone();
            this._x *= v.x;
            this._y *= v.y;
            this._z *= v.z;

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Multiplies the corresponding components of two vectors and returns the product.  Neither input vector is changed.
         * @param v1 The vector to multiply.
         * @param v2 The vector to multiply.
         * @returns The product of the vectors.
         */
        public static multiply( v1: Vector3, v2: Vector3 ): Vector3 {
            return new Vector3( v1.x * v2.x, v1.y * v2.y, v1.z * v2.z );
        }

        /**
         * Multiplies this vector's x and y values by the provided scalar.
         * @param scalar The scalar value to multiply by.
         * @returns This vector after being multiplied by the provided scalar.
         */
        public multiplyScalar( scalar: number ): Vector3 {
            const oldVector = this.clone();
            if ( !Vector3.isValidVectorValue( scalar ) ) {
                throw new Error( "Vector3::multiplyScalar() - tried to multiply by invalid scalar: " + scalar );
            } else {
                this._x *= scalar;
                this._y *= scalar;
                this._z *= scalar;
            }

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Multiplies the vector by the scalar and returns the result.  The input vector is not changed.
         * @param v The vector to multiply.
         * @param scalar The scalar to multiply.
         * @returns The product of the vector and the scalar.
         */
        public static multiplyScalar( v: Vector3, scalar: number ): Vector3 {
            if ( !Vector3.isValidVectorValue( scalar ) ) {
                throw new Error( "Vector3::multiplyScalar() - tried to multiply by invalid scalar: " + scalar );
            } else {
                return new Vector3( v.x * scalar, v.y * scalar, v.z * scalar );
            }
        }

        /**
         * Divides this Vector3 by the provided vector.
         * @param v The vector to divide by.
         * @returns This vector after being divided by the provided vector. If any components of the target vector are 0, undefined is returned instead.
         */
        public divide( v: Vector3 ): Vector3 {
            // If any components of the passed vector are zero, we don't want to perform the division.
            if ( v.x === 0 || v.y === 0 || v.z === 0 ) {
                throw new Error( "Vector3::divide() - Cannot divide by zero." );
            }

            const oldVector = this.clone();
            this._x /= v.x;
            this._y /= v.y;
            this._z /= v.z;

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Divides the corresponding components of two vectors and returns the quotient.  Neither input vector is changed.
         * @param v1 The vector to divide.
         * @param v2 The vector to divide by.
         * @returns The quotient of the vectors.
         */
        public static divide( v1: Vector3, v2: Vector3 ): Vector3 {

            // If any components of the vector to divide by are zero, we don't want to perform the division.
            if ( v2.x === 0 || v2.y === 0 || v2.z === 0 ) {
                throw new Error( "Vector3::divide() - Cannot divide by zero." );
            }

            return new Vector3( v1.x / v2.x, v1.y / v2.y, v1.z / v2.z );
        }

        /**
         * Divides the x and y values in this Vector3 by the provided scalar.
         * @param scalar The scalar value.
         * @returns This vector after being divided by the provided scalar. If the scalar is 0, an error is thrown.
         */
        public divideScalar( scalar: number ): Vector3 {
            // Check if the scalar is a valid vector value, passing true to make it fail for 0 too since we can't divide by a 0 scalar.
            if ( !Vector3.isValidVectorValue( scalar, true ) ) {
                throw new Error( "Vector3::divideScalar() - Cannot divide by invalid scalar: " + scalar );
            }

            return this.multiplyScalar( 1 / scalar );
        }

        /**
         * Divides the vector by the scalar and returns the result.  The input vector is not changed.
         * @param v The vector to divide.
         * @param scalar The scalar to divide by.
         * @returns The vector after being divided by the scalar. If the scalar is 0, an error is thrown.
         */
        public static divideScalar( v: Vector3, scalar: number ): Vector3 {
            if ( !Vector3.isValidVectorValue( scalar, true ) ) {
                throw new Error( "Vector3::divideScalar() - tried to divide by invalid scalar: " + scalar );
            } else {
                return new Vector3( v.x / scalar, v.y / scalar, v.z / scalar );
            }
        }

        /**
         * Returns a dot product of this vector and the provided vector.
         * @param v The vector being evaluated.
         * @returns The dot product of this vector and the provided one.
         */
        public dot( v: Vector3 ): number {
            return this._x * v.x + this._y * v._y + this._z * v.z;
        }

        /**
         * Returns the length of this vector. Prefer lengthSquared when possible as it is cheaper to avoid square roots.
         * @returns Vector3
         */
        public length(): number {
            return Math.sqrt( this._x * this._x + this._y * this._y + this._z * this._z );
        }

        /**
         * Returns the length of this vector squared. Prefer this over length() when possible as it is cheaper to avoid square roots.
         * @returns Vector3
         */
        public lengthSquared(): number {
            return this._x * this._x + this._y * this._y + this._z * this._z;
        }

        /**
         * Performs normalization on this vector and returns the vector after being normalized. 
         * If this vector is 0 length (meaning it has no direction and can't be properly normalized)
         * An error is thrown.
         * @returns Vector3
         */
        public normalize(): Vector3 {
            const length = this.length();
            if ( length === 0 ) {

                // Previously threw an error. Dev consensus is that we should not be booting players out of the game
                // when this occurs, and instead just return itself. DH 2020/07/01
                return this;
            } else {
                return this.divideScalar( length );
            }
        }

        /**
         * Performs linear interpolation on this Vector3. 
         * @param v The vector to interpolate by.
         * @param amount The amount to interpolate by.
         * @returns This vector after the lerp has been applied.
         */
        public lerp( v: Vector3, amount: number ): Vector3 {
            if ( !Vector3.isValidVectorValue( amount ) ) {
                throw new Error( "Vector3::lerp() - Cannot lerp by invalid amount: " + amount );
            }

            const oldVector = this.clone();
            this._x += ( v.x - this._x ) * amount;
            this._y += ( v.y - this._y ) * amount;
            this._z += ( v.z - this._z ) * amount;

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Determines equality between this Vector3 and the provided Vector3.
         * @param v The Vector3 being checked against.
         * @returns True if the passed vector has the same x, y, and z as this one.
         */
        public equals( v: Vector3 ): boolean {
            return ( ( v.x === this._x ) && ( v.y === this._y ) && ( v.z === this._z ) );
        }

        /**
         * Returns a string representation of this vector.
         */
        public toString(): string {
            return `[${this._x},${this._y},${this._z}]`;
        }

        private notifyPropertyChanged( code: number, oldValue: any, newValue: any ): void {
            if ( this._propertyChangeSignal !== undefined && this.eventsEnabled ) {
                this._propertyChangeSignal.emit( code, oldValue, newValue );
            }
        }

        private static isValidVectorValue( value: number, failOnZero: boolean = false ): boolean {
            if ( failOnZero && value === 0 ) {
                return false;
            } else {
                return Utilities.exists( value ) && isFinite( value );
            }
        }
    }
}