namespace Zen.PickBonus {

    /**
     * Handler for laying out pick items in a circle, ordering by index counter-clockwise starting from the right.
     * This handler can also lay items out in an ellipse if provided differing x and y radii.
     */
    export class PickBonusCircularItemLayoutHandler extends Zen.BaseConfig implements IPickBonusItemLayoutHandler {

        /**
         * The radius in each dimension of the circle/ellipse in which the objects should be laid out.
         */
        public radius: Zen.Vector2;

        /**
         * The positional offset to apply to all generated pick item transforms.
         */
        public offset: Zen.Vector2 = Zen.Vector2.zero;

        /**
         * If true, objects will given a rotation based on their position around the circumference of the circle,
         * essentially facing outwards from the center.
         */
        public rotateBasedOnPosition: boolean = false;

        /**
         * The layout type key used to denote this layout handler should be used.
         */
        public type: string = "pickItemCircle";

        /**
         * Get the transform for an item at a given index. The items are laid out by index counter-clockwise starting from the right.
         * @param itemIndex The index of the item to be retrieved.
         * @param numberOfItems The number of items being laid out. May be used by certain layout handlers to
         *  calculate layout positions.
         * @returns The transform that the object at the given index should be placed.
         */
        public getTransformForIndex( index: number, numberOfItems: number ): Zen.Transform {
            const indexRatio = ( index / numberOfItems );

            return new Zen.Transform( {
                position: {
                    x: ( Math.cos( ( Math.PI * 2 ) * indexRatio ) * this.radius.x ) + this.offset.x,
                    y: ( Math.sin( ( Math.PI * 2 ) * indexRatio ) * this.radius.y ) + this.offset.y
                },
                rotation: {
                    z: ( this.rotateBasedOnPosition ? ( indexRatio * 360 ) : 0 )
                }
            } );
        }

        /**
         * Loads in data for this layout handler.
         * @param params The parameters from which this handler should be populated.
         */
        public applyParams( params: any ): void {
            this.retrieveOptionalField( params, "rotateBasedOnPosition" );
            this.verifyRequiredField( params, "radius" );

            if ( params.offset !== undefined ) {
                this.offset = Zen.Vector2.fromJson( params.offset );
            }

            if ( typeof params.radius === "number" ) {
                this.radius = new Zen.Vector2( params.radius, params.radius );
            } else if ( Zen.ObjectUtilities.isObject( params.radius ) ) {
                this.radius = Zen.Vector2.fromJson( params.radius );
            } else {
                throw new Zen.InvalidConfigFieldTypeError( this, params, "radius", "number, or a Vector2 indicating an x and y radius" );
            }
        }
    }

    Zen.Factory.register( PickBonusCircularItemLayoutHandler, "pickItemCircle" );
}