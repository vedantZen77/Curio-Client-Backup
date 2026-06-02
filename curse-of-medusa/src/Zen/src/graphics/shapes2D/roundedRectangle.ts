/// <reference path="baseShape.ts" />

module Zen {

    /**
     * Represents a rounded rectangle shape
     */
    export class RoundedRectangle extends BaseShape {

        /**
         * The size of this shape.
         */
        public size: Zen.Vector3 = Vector3.one;

        /**
         * The radius of the circles that cut off the rounded corners
         */
        public cornerRadius: number;

        /**
         * Constructs a rectangle with rounded corners
         * 
         * @param position The position of this shape.
         * @param size The size of this shape.
         * @param cornerRadius The rounded radius of the corners.
         */
        public constructor( position?: Zen.Vector3, size?: Zen.Vector3, cornerRadius?: number ) {
            super( position );

            if ( position === undefined ) {
                position = Zen.Vector3.zero;
            }

            if ( size !== undefined ) {
                this.size = size;
            }
            this.cornerRadius = cornerRadius;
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

            if ( jsonConfiguration.cornerRadius !== undefined ) {
                this.cornerRadius = jsonConfiguration.cornerRadius;
            }
        }

        /**
         * Clones this shape.
         * @returns a clone of this shape
         */
        public clone(): RoundedRectangle {
            return new RoundedRectangle( this.position, this.size, this.cornerRadius );
        }
    }
}
