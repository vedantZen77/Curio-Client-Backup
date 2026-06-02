module Zen {

    /**
     * A factory used to create PixiBlurFilters.
     */
    export class PixiBlurFilterFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.FILTER_BLUR;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): IFilter {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length === 1 && params[0] instanceof BlurFilterComponentConfig ) {
                let config = params[0] as BlurFilterComponentConfig;
                return new PixiBlurFilter( config.blur, config.quality );
            } else {
                throw new Error( "BlurFilterFactory::Construct Expects [frameIds: BlurFilterComponentConfig] in parameters." );
            }
        }
    }
}