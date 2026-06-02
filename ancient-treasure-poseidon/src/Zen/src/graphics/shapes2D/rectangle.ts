/// <reference path="baseShape.ts" />

module Zen {

    /**
     * Represents a rectangle shape.
     */
    export class Rectangle extends BaseShape {

        /**
         * The size of this rectangle
         */
        public size: Zen.Vector3;

        /**
         * Constructs a rectangle
         * 
         * @param position The position of this rectangle. Default: Vector3.zero
         * @param size The size of this rectangle. Default: Vector3.zero
         */
        public constructor( position: Zen.Vector3 = Vector3.zero, size: Zen.Vector3 = Vector3.zero ) {
            super( position );

            this.size = size;
        }

        /**
         * Returns the y position of the top edge.
         */
        public get top(): number {
            return this.position.y;
        }

        /**
         * Returns the y position of the bottom edge.
         */
        public get bottom(): number {
            return this.position.y + this.size.y;
        }

        /**
         * Returns the x position of the left edge.
         */
        public get left(): number {
            return this.position.x;
        }

        /**
         * Returns the x position of the right edge.
         */
        public get right(): number {
            return this.position.x + this.size.x;
        }

        /**
         * Returns the z position of the front edge.
         */
        public get front(): number {
            return this.position.z;
        }

        /**
         * Returns the z position of the back edge.
         */
        public get back(): number {
            return this.position.z + this.size.z;
        }

        /**
         * Determines if the other shape intersects with this one. Axis-aligned test only.
         * @param other The other shape to be tested.
         */
        public intersects( other: IShape ): boolean {
            // TODO: This only accounts for 2D
            if ( other instanceof Rectangle ) {
                return ( this.left <= other.right && this.right >= other.left &&
                    this.top >= other.bottom && this.bottom <= other.top );
            } else if ( other instanceof Circle ) {
                let deltaX = other.position.x - Math.max( this.left, Math.min( other.position.x, this.right ) );
                let deltaY = other.position.y - Math.max( this.top, Math.min( other.position.y, this.bottom ) );
                return ( deltaX * deltaX + deltaY * deltaY ) <= ( other.radius * other.radius );
            }

            // TODO: Fill in other intersection tests.

            return super.intersects( other );
        }

        /**
         * Configures this shape from the provided JSON configuration object.
         * @param jsonConfiguration The JSON configuration to extract properties from.
         */
        public configureFromJson( jsonConfiguration: any ): void {
            super.configureFromJson( jsonConfiguration );

            if ( jsonConfiguration.size !== undefined ) {
                this.size.populateFromJson( jsonConfiguration.size );
            }
        }

        /**
         * Clones this shape
         * 
         * @returns a clone of the shape
         */
        public clone(): Rectangle {
            return new Rectangle( this.position, this.size );
        }
    }
}
