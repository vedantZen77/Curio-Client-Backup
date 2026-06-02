module Zen {

    /**
     * A factory used to create PixiSpineAnimations.
     */
    export class PixiSpineAnimationFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.SPINE_ANIMATION;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): ISpineAnimation {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length >= 1 ) {
                let asset = params[0] as Zen.Asset;
                let animationId: string;
                let loop: boolean;
                let timeScale: number;

                if ( params.length >= 2 ) {
                    animationId = String( params[1] );
                }
                if ( params.length >= 3 ) {
                    loop = Boolean( params[2] );
                }
                if ( params.length >= 4 ) {
                    timeScale = Number( params[3] );
                }
                return new PixiSpineAnimation( asset, animationId, loop, timeScale );
            } else {
                throw new Error( "PixiSpineAnimationFactory::Construct Expects [asset: Zen.Asset, animationId?: string, loop?: boolean, timeScale?: number] in parameters." );
            }
        }
    }
}