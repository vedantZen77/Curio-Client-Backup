module Zen {

    /**
     * The base class for all shapes.
     */
    export abstract class BaseShape implements IShape {

        /**
         * The position of this shape.
         */
        public position: Zen.Vector3;

        /**
         * Creates a new base shape.
         * @param position The position of this shape. Default: Vector3.zero
         */
        public constructor( position: Zen.Vector3 = Vector3.zero ) {
            this.position = position;
        }

        /**
         * Determines if the other shape intersects with this one. Axis-aligned test only.
         * @param other The other shape to be tested.
         */
        public intersects( other: IShape ): boolean {

            // By default, base shape always returns false.
            return false;
        }

        /**
         * Configures this shape from the provided JSON configuration object.
         * @param jsonConfiguration The JSON configuration to extract properties from.
         */
        public configureFromJson( jsonConfiguration: any ): void {
            if ( jsonConfiguration.position !== undefined ) {
                this.position.populateFromJson( jsonConfiguration.position );
            }
        }
    }
}