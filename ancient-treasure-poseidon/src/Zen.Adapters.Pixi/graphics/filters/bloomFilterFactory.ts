module Zen {

    /**
     * A factory used to create PixiBloomFilters.
     */
    export class PixiBloomFilterFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.FILTER_BLOOM;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): IFilter {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length === 1 && params[0] instanceof BloomFilterComponentConfig ) {
                let config = params[0] as BloomFilterComponentConfig;
                return new PixiBloomFilter( config.blur, config.quality );
            } else {
                throw new Error( "BloomFilterFactory::Construct Expects [frameIds: BloomFilterComponentConfig] in parameters." );
            }
        }
    }
}