module Zen {

    /**
     * A factory used to create PixiSprites.
     */
    export class PixiSpriteFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.SPRITE;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): ISprite {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length >= 1 ) {
                let texture = params[0] as ITexture;
                return new PixiSprite( texture );
            } else {
                throw new Error( "PixiSpriteFactory::Construct Expects [texture:ITexture] in parameters." );
            }
        }
    }
}