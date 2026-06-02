module Zen {

    /**
     * A factory used to create PixiGlowFilters.
     */
    export class PixiGlowFilterFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.FILTER_GLOW;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): IFilter {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length === 1 && params[0] instanceof GlowFilterComponentConfig ) {
                let config = params[0] as GlowFilterComponentConfig;
                return new PixiGlowFilter( config.distance, config.outerStrength, config.innerStrength, config.color, config.quality );
            } else {
                throw new Error( "GlowFilterFactory::Construct Expects [frameIds: GlowFilterComponentConfig] in parameters." );
            }
        }
    }
}