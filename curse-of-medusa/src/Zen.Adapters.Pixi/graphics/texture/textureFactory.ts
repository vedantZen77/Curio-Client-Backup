module Zen {

    /**
     * A factory used to create PixiTextures.
     */
    export class PixiTextureFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.TEXTURE;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): ITexture {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length >= 1 ) {
                let assetName = String( params[0] );
                return PixiTexture.fromNamedTexture( assetName );
            } else {
                throw new Error( "PixiTextureFactory::Construct Expects [assetName:string] in parameters." );
            }
        }
    }
}