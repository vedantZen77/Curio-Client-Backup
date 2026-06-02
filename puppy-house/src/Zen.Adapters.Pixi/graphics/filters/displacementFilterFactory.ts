module Zen {

    /**
     * A factory used to create PixiDisplacementFilters.
     */
    export class PixiDisplacementFilterFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.FILTER_DISPLACEMENT;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): IDisplacementFilter {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length === 1 ) {
                let sprite = params[0] as ISprite;
                return new PixiDisplacementFilter( sprite );
            } else {
                throw new Error( "DisplacementFilterFactory::Construct Expects [sprite: ISprite] in parameters." );
            }
        }
    }
}