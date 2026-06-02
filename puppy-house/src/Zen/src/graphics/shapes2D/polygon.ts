/// <reference path="baseShape.ts" />

module Zen {

    /**
     * Represents a polygonal shape defined by an array of points
     */
    export class Polygon extends BaseShape {

        /**
         * The list of points that define the polygon
         */
        public points: Zen.Vector3[];

        /**
         * Constructs a polygon shape.
         * @param position The position of this shape.
         * @param points An array of points that define this polygon.
         */
        public constructor( position?: Zen.Vector3, points?: Zen.Vector3[] ) {
            if ( position === undefined ) {
                position = Zen.Vector3.zero;
            }
            super( position );

            if ( points !== undefined && points.length > 0 && points.length < 3 ) {
                throw new Error( "A polygon must contain at least three points." );
            }
            this.points = points;
        }

        /**
         * Configures this shape from the provided JSON configuration object.
         * @param jsonConfiguration The JSON configuration to extract properties from.
         */
        public configureFromJson( jsonConfiguration: any ): void {
            super.configureFromJson( jsonConfiguration );

            let points: Zen.Vector3[] = [];
            if ( jsonConfiguration.points !== undefined ) {
                for ( let pt in jsonConfiguration.points ) {
                    if ( jsonConfiguration.points.hasOwnProperty( pt ) ) {
                        points.push( Zen.Vector3.fromJson( jsonConfiguration.points[pt] ) );
                    }
                }
            }
            this.points = points;
        }

        /**
         * Clones this shape
         * 
         * @returns a clone of the shape
         */
        public clone(): Polygon {
            return new Polygon( this.position, this.points );
        }
    }
}
