module Zen {

    /**
     * A factory used to create PixiClippingObjects.
     */
    export class PixiClippingObjectFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.CLIPPING_OBJECT;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): IClippingObject {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length === 1 ) {
                let shape = params[0] as IShape;
                return new PixiClippingObject( shape );
            } else {
                throw new Error( "ClippingObjectFactory::Construct Expects [mask: IShape] in parameters." );
            }
        }
    }
}