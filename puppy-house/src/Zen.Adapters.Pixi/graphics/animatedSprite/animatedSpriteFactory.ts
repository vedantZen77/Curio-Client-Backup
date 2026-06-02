module Zen {

    /**
     * A factory used to create PixiAnimatedSprites.
     */
    export class PixiAnimatedSpriteFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.ANIMATED_SPRITE;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): IAnimatedSprite {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length === 1 ) {

                // Take the first one as a string array
                let frameIds = params[0] as string[];
                return new PixiAnimatedSprite( frameIds );
            } else {
                throw new Error( "AnimatedSpriteFactory::Construct Expects [frameIds: string[]] in parameters." );
            }
        }
    }
}