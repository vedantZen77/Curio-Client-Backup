/// <reference path="baseShape.ts" />

module Zen {

    /**
     * Represents a circle shape
     */
    export class Circle extends BaseShape {

        /**
         * The circle's radius
         */
        public radius: number;

        /**
         * Constructs a circle 
         * 
         * @param x the x coordinate of the center of the circle
         * @param y the y coordinate of the center of the circle
         * @param radius the circle's radius
         */
        public constructor( position?: Zen.Vector3, radius?: number ) {
            if ( position === undefined ) {
                position = Zen.Vector3.zero;
            }
            super( position );

            this.radius = radius;
        }

        /**
         * Configures this shape from the provided JSON configuration object.
         * @param jsonConfiguration The JSON configuration to extract properties from.
         */
        public configureFromJson( jsonConfiguration: any ): void {
            super.configureFromJson( jsonConfiguration );

            if ( jsonConfiguration.radius !== undefined ) {
                this.radius = jsonConfiguration.radius;
            }
        }

        /**
         * Clones this shape
         * 
         * @returns a clone of the shape
         */
        public clone(): Circle {
            return new Circle( this.position, this.radius );
        }
    }
}
