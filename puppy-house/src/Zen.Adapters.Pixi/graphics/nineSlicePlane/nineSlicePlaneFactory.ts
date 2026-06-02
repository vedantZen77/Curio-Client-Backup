module Zen {

    /**
     * A factory used to create PixiNineSlicePlanes.
     */
    export class PixiNineSlicePlaneFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.NINE_SLICE_PLANE;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): INineSlicePlane {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length === 5 ) {
                let texture = params[0] as ITexture;
                let left = params[1] as number;
                let top = params[2] as number;
                let right = params[3] as number;
                let bottom = params[4] as number;
                return new PixiNineSlicePlane( texture, left, top, right, bottom );
            } else {
                throw new Error( "PixiNineSlicePlaneFactory::Construct Expects [texture:ITexture, left:number, top:Number, right:number, bottom: number] in parameters." );
            }
        }
    }
}