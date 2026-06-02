module Zen {

    /**
     * A factory used to create PixiAnimatedSprites.
     */
    export class PixiTilingSpriteFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.TILING_SPRITE;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): ITilingSprite {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length === 3 ) {
                let texture = params[0] as ITexture;
                let width = Number( params[1] );
                let height = Number( params[2] );
                return new PixiTilingSprite( texture, width, height );
            } else {
                throw new Error( "PixiTilingSpriteFactory::Construct Expects [texture: ITexture, width: number, height: number] in parameters." );
            }
        }
    }
}