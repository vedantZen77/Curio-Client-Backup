module Zen {

    /**
     * Represents the signature for a function which can be used as a callback for vector event value changes.
     */
    export type VectorEventListener = ( code: VectorValueChangeCode, oldValue: any, newValue: any ) => void;

    /**
     * Defines a vector with 2 components.
     */
    export class Vector2 {

        private _x: number;
        private _y: number;
        private _propertyChangeSignal: BaseSignal;

        /**
         * Indicates whether changes to this object should trigger notifications. Default: true
         */
        public eventsEnabled: boolean = true;

        /**
         * Creates a new instance of a Vector2.
         * @param x Initial x value of this vector.
         * @param y Initial y value of this vector.
         */
        public constructor( x: number, y: number ) {
            if ( !this.isValidVectorValue( x ) || !this.isValidVectorValue( y ) ) {
                throw new Error( "Vector2::constructor() - can't create vector with invalid component value." );
            }

            this._x = x;
            this._y = y;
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
         * Returns a new vector 2 with all zero values.
         * @returns Vector2
         */
        public static get zero(): Vector2 {
            return new Vector2( 0, 0 );
        }

        /**
         * Returns a new vector 2 with all values set to 1.
         * @returns Vector2
         */
        public static get one(): Vector2 {
            return new Vector2( 1, 1 );
        }

        /**
         * @returns The x component of this Vector2.
         */
        public get x(): number {
            return this._x;
        }

        /**
         * Sets the x component of this Vector2.
         * @param value - The new x value.
         */
        public set x( value: number ) {
            this.setX( value );
        }

        /**
         * @returns The y component of this Vector2.
         */
        public get y(): number {
            return this._y;
        }

        /**
         * Sets the y component of this Vector2.
         * @param value - The new y value.
         */
        public set y( value: number ) {
            this.setY( value );
        }

        /**
         * Alias for the x vector component.
         */
        public get width(): number {
            return this.x;
        }

        /**
         * Alias for the x vector component.
         */
        public set width( value: number ) {
            this.x = value;
        }

        /**
         * Alias for the y vector component.
         */
        public get height(): number {
            return this.y;
        }

        /**
         * Alias for the y vector component.
         */
        public set height( value: number ) {
            this.y = value;
        }

        /**
         * Creates a new vector 2 from the provided JSON object.
         * @param rawJson The JSON object from which to create the vector 2.
         * @param defaultFromOne Optional. Indicates whether or not the vector should default its elements to one. Default: false.
         * @returns A new vector with its component values filled in from the provided JSON object.
         */
        public static fromJson( rawJson: any, defaultFromOne: boolean = false ): Vector2 {
            let point: Vector2 = Vector2.zero;
            if ( defaultFromOne ) {
                point = Vector2.one;
            }
            point.populateFromJson( rawJson );
            return point;
        }

        /**
         * Returns a new vector 2 using the x and y values of the passed-in
         * vector3. The z component is dropped.
         * @param v The vector 3 whose x and y values to use.
         */
        public static fromVector3( v: Vector3 ): Vector2 {
            return new Vector2( v.x, v.y );
        }

        /**
         * Populates this vector 2 from the provided JSON object.
         * @param jsonObj The JSON object from which to populate the vector 2.
         * @returns This vector after being populated from the given config.
         */
        public populateFromJson( jsonObj: any ): Vector2 {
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

            return this;
        }

        /**
         * Sets an event listener for this Vector2 when it is changed.
         * @param eventListener Event listener to be set.
         */
        public addEventListener( eventListener: VectorEventListener ): void {
            if ( this._propertyChangeSignal === undefined ) {
                this._propertyChangeSignal = new BaseSignal();
            }
            this._propertyChangeSignal.registerListener( this, eventListener );
        }

        /**
         * Calculates the distance between two Vector2 objects.
         * @param pointA The first point.
         * @param pointB The second point.
         * @returns The distance between the two vectors.
         */
        public static distance( pointA: Vector2, pointB: Vector2 ): number {
            let a = pointA.x - pointB.x;
            let b = pointA.y - pointB.y;

            return Math.abs( Math.sqrt( a * a + b * b ) );
        }

        /**
         * Sets the x and y values of this Vector2.
         * @param x The new X value of this vector.
         * @param y The new Y value of this vector.
         * @param triggerEvents Optional. Whether or not the event listener should be triggered for this value change. Default true.
         * @returns This vector with the new X/Y/Z values.
         */
        public setValues( x: number, y: number, triggerEvents: boolean = true ): Vector2 {
            const components: number[] = [x, y];
            for ( let value of components ) {
                if ( !this.isValidVectorValue( value ) ) {
                    throw new Error( "Vector2::setValues() - can't set invalid component " + value );
                }
            }

            const changed: boolean = ( x !== this._x || y !== this._y );
            const oldVector = this.clone();

            this._x = x;
            this._y = y;

            if ( changed && triggerEvents ) {
                this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );
            }

            return this;
        }

        /**
         * Sets the x component of this Vector2.
         * @param value The x value.
         * @param triggerEvents Optional. Whether or not the event listener should be triggered for this value change. Default true.
         * @returns This vector with the new x value.
         */
        public setX( value: number, triggerEvents: boolean = false ): Vector2 {
            if ( value !== this._x && this.isValidVectorValue( value ) ) {
                const oldX: number = this._x;
                this._x = value;
                if ( triggerEvents ) {
                    this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_X, oldX, this._x );
                }
            }

            return this;
        }

        /**
         * Sets the y component of this Vector2.
         * @param value The y value.
         * @param triggerEvents Optional. Whether or not the event listener should be triggered for this value change. Default true.
         * @returns This vector with the new y value.
         */
        public setY( value: number, triggerEvents: boolean = true ): Vector2 {
            if ( value !== this._y && this.isValidVectorValue( value ) ) {
                const oldY: number = this._y;
                this._y = value;
                if ( triggerEvents ) {
                    this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_Y, oldY, this._y );
                }
            }

            return this;
        }

        /**
         * Clones this Vector2.
         * @returns A new vector with the same x and y values as this one.
         */
        public clone(): Vector2 {
            return new Vector2( this._x, this._y );
        }

        /**
         * Copies the x and y values from an existent vector.
         * @param v Vector from which the x and y values are copied from.
         * @param triggerEvents Optional. Whether or not the event listener should be triggered for this value change. Default true.
         * @returns This vector after having the provided vector's values copied over.
         */
        public copyFrom( sourceVector: Vector2, triggerEvents: boolean = true ): Vector2 {
            const oldVector = this.clone();
            this._x = sourceVector.x;
            this._y = sourceVector.y;

            if ( triggerEvents ) {
                this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );
            }

            return this;
        }

        /**
         * Adds the provided vector to this one.
         * @param v The vector to add.
         * @returns This vector after having the provided vector added to it.
         */
        public add( sourceVector: Vector2 ): Vector2 {
            const oldVector = this.clone();
            this._x += sourceVector.x;
            this._y += sourceVector.y;

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Subtracts the provided vector from this vector.
         * @param v The vector to subtracted from.
         * @returns This vector after having the provided vector subtracted from it.
         */
        public subtract( v: Vector2 ): Vector2 {
            const oldVector = this.clone();
            this._x -= v.x;
            this._y -= v.y;

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Multiplies this vector by the provided vector.
         * @param v The vector to multiply against.
         * @returns This vector after being multiplied by the provided vector.
         */
        public multiply( v: Vector2 ): Vector2 {
            const oldVector = this.clone();
            this._x *= v.x;
            this._y *= v.y;

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Multiplies this vector's x and y values by the provided scalar.
         * @param scalar The scalar value to multiply by.
         * @returns This vector after being multiplied by the provided scalar.
         */
        public multiplyScalar( scalar: number ): Vector2 {
            const oldVector = this.clone();
            if ( !this.isValidVectorValue( scalar ) ) {
                throw new Error( "Vector2::multiplyScalar() - tried to multiply by invalid scalar: " + scalar );
            } else {
                this._x *= scalar;
                this._y *= scalar;
            }

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Divides this Vector2 by the provided vector.
         * @param v The vector to divide by.
         * @returns This vector after being divided by the provided vector. If any components of the target vector are 0, undefined is returned instead.
         */
        public divide( v: Vector2 ): Vector2 {
            // If any components of the passed vector are zero, we don't want to perform the division.
            if ( v.x === 0 || v.y === 0 ) {
                throw new Error( "Vector2::divide() - Cannot divide by zero." );
            }

            const oldVector = this.clone();
            this._x /= v.x;
            this._y /= v.y;

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Divides the x and y values in this Vector2 by the provided scalar.
         * @param scalar The scalar value.
         * @returns This vector after being divided by the provided scalar. If the scalar is 0, undefined is returned instead.
         */
        public divideScalar( scalar: number ): Vector2 {

            // Check if the scalar is a valid vector value, passing true to make it fail for 0 too since we can't divide by a 0 scalar.
            if ( !this.isValidVectorValue( scalar, true ) ) {
                throw new Error( "Vector2::divideScalar() - Cannot divide by invalid scalar: " + scalar );
            }
            return this.multiplyScalar( 1 / scalar );
        }

        /**
         * Returns a dot product of this vector and the provided vector.
         * @param v The vector being evaluated.
         * @returns The dot product of this vector and the provided one.
         */
        public dot( v: Vector2 ): number {
            return this._x * v.x + this._y * v.y;
        }

        /**
         * Returns the length of this vector. 
         * Prefer lengthSquared when possible as it is cheaper to avoid square roots.
         * @returns The exact magnitude of this vector.
         */
        public length(): number {
            return Math.sqrt( this._x * this._x + this._y * this._y );
        }

        /**
         * Returns the length of this vector squared. Prefer this over length() when 
         * possible as it is cheaper to avoid square roots.
         * @returns The squared length of the vector.
         */
        public lengthSquared(): number {
            return this._x * this._x + this._y * this._y;
        }

        /**
         * Performs normalization on this vector in-place. If the resulting vector is 0 length (meaning it has no direction and
         * can't be properly normalized), an error is thrown.
         * @returns This vector normalized.
         */
        public normalize(): Vector2 {
            if ( this.length() === 0 ) {
                // Previously threw an error. Dev consensus is that we should not be booting players out of the game
                // when this occurs, and instead just return itself. DH 2020/07/01
                return this;
            } else {
                return this.divideScalar( this.length() );
            }
        }

        /**
         * Performs linear interpolation on this Vector2.
         * @param v The vector to interpolate by.
         * @param amount The amount to interpolate by.
         * @returns This vector after the lerp has been applied.
         */
        public lerp( v: Vector2, amount: number ): Vector2 {
            if ( !this.isValidVectorValue( amount ) ) {
                throw new Error( "Vector2::lerp() - Cannot lerp by invalid amount:" + amount );
            }

            const oldVector = this.clone();
            this._x += ( v.x - this._x ) * amount;
            this._y += ( v.y - this._y ) * amount;

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Determines equality between this Vector2 and the provided Vector2.
         * @param v The Vector2 being checked against.
         * @returns True if the passed vector has the same x and y as this one.
         */
        public equals( v: Vector2 ): boolean {
            return ( ( v.x === this._x ) && ( v.y === this._y ) );
        }

        /**
         * Determines if both elements of this vector are less than those of the passed vector.
         * @param v The Vector2 being checked against.
         * @returns True if both elements of this vector are less than those of the passed vector.
         */
        public lessThan( v: Vector2 ): boolean {
            return ( ( this._x < v._x ) && this._y < v._y );
        }

        /**
         * Determines if both elements of this vector are greater than those of the passed vector.
         * @param v The Vector2 being checked against.
         * @returns True if both elements of this vector are greater than those of the passed vector.
         */
        public greaterThan( v: Vector2 ): boolean {
            return ( ( this._x > v._x ) && this._y > v._y );
        }

        /**
         * Performs rotation around the provided point at the given angle.
         * @param center The Vector2 center point to rotate around.
         * @param angle The angle (in radians) used for the rotation.
         * @returns This vector after it has been rotated around the provided [[Vector2]].
         */
        public rotateAt( center: Vector2, angle: number ): Vector2 {
            if ( !this.isValidVectorValue( angle ) ) {
                throw new Error( "Vector2::rotateAt() - Cannot rotate by invalid angle: " + angle );
            }

            const cos = Math.cos( angle );
            const sin = Math.sin( angle );

            const deltaX = this._x - center.x;
            const deltaY = this._y - center.y;

            const oldVector = this.clone();
            this._x = deltaX * cos - deltaY * sin + center.x;
            this._y = deltaX * sin + deltaY * cos + center.y;

            this.notifyPropertyChanged( VectorValueChangeCode.CHANGE_ALL, oldVector, this );

            return this;
        }

        /**
         * Returns the angle between this vector and the x-axis.
         * @returns number representing the angle
         */
        public angleFromXAxis(): number {
            let angle = Math.atan2( this._y, this._x );
            if ( angle < 0 ) {
                angle += 2 * Math.PI;
            }
            return angle;
        }

        /**
         * Calculates the direction angle in radians from this position to the
         * target position.
         * @param target The target to calculate the direction to.
         * @param offsetFromX Indicates whether to offset from the X axis (-90 deg), making 0 degrees point up. Default: true.
         * @returns The angle in radians. Range: [-pi < return value <= pi].
         */
        public angleTo( target: Vector2, offsetFromX: boolean = true ): number {
            let angle = Math.atan2( this._y - target._y, this._x - target._x );
            if ( offsetFromX ) {
                angle -= ( Math.PI / 2 );
                if ( angle <= -Math.PI ) {
                    angle += ( Math.PI * 2 );
                }
            }
            return angle;
        }

        /**
         * Returns a string representation of this vector.
         */
        public toString(): string {
            return `[${this._x},${this._y}]`;
        }

        private notifyPropertyChanged( code: VectorValueChangeCode, oldValue: any, newValue: any ) {
            if ( this._propertyChangeSignal !== undefined && this.eventsEnabled ) {
                this._propertyChangeSignal.emit( code, oldValue, newValue );
            }
        }

        private isValidVectorValue( value: number, failOnZero: boolean = false ): boolean {
            if ( failOnZero && value === 0 ) {
                return false;
            } else {
                return Utilities.exists( value ) && isFinite( value );
            }
        }
    }
}