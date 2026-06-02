/// <reference path="baseShape.ts" />

module Zen {

    /**
     * A shape defined by a sprite
     */
    export class SpriteMask extends BaseShape {

        /**
         * The sprite that defines the shape
         */
        public sprite: ISprite;

        /**
         * Constructs a sprite mask shape.        
         * @param position The position of this shape.
         * @param sprite The sprite that defines this shape.
         */
        public constructor( position?: Zen.Vector3, sprite?: ISprite ) {
            if ( position === undefined ) {
                position = Zen.Vector3.zero;
            }
            super( position );

            this.sprite = sprite;
        }

        /**
         * Configures this shape from the provided JSON configuration object.
         * @param jsonConfiguration The JSON configuration to extract properties from.
         */
        public configureFromJson( jsonConfiguration: any ): void {
            super.configureFromJson( jsonConfiguration );

            if ( jsonConfiguration.assetName !== undefined ) {
                // TODO: Link sprite component.
            }
        }

        /**
         * Clones this shape.
         * @returns a clone of this shape
         */
        public clone(): SpriteMask {
            return new SpriteMask( this.position, this.sprite );
        }
    }
}
