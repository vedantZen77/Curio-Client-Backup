/// <reference path="baseShape.ts" />

module Zen {

    /**
     * Represents an ellipse shape
     */
    export class Ellipse extends BaseShape {

        /**
         * The size of this shape.
         */
        public size: Zen.Vector3 = Vector3.one;

        /**
         * Creates a new ellipse.
         * @param position The position of this shape.
         * @param size The size of this shape.
         */
        public constructor( position?: Zen.Vector3, size?: Zen.Vector3 ) {
            super( position );

            if ( position === undefined ) {
                position = Zen.Vector3.zero;
            }

            if ( size !== undefined ) {
                this.size = size;
            }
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
         * Clones this shape.
         * @returns A clone of this shape.
         */
        public clone(): Ellipse {
            return new Ellipse( this.position, this.size );
        }
    }
}
