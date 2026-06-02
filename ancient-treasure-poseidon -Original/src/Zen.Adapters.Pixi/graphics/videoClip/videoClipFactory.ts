module Zen {

    /**
     * A factory used to create PixiAnimatedSprites.
     */
    export class PixiVideoClipFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.VIDEO_CLIP;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): IVideoClip {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length === 1 ) {
                let path = String( params[0] );
                return new PixiVideoClip( path );
            } else {
                throw new Error( "PixiVideoClipFactory::Construct Expects [path: string] in parameters." );
            }
        }
    }
}