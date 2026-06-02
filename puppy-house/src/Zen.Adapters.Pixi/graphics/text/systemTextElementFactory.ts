module Zen {

    /**
     * A factory used to create PixiPixiSystemTextElements.
     */
    export class PixiSystemTextElementFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.SYSTEM_TEXT_ELEMENT;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): PixiSystemTextElement {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length === 1 ) {

                // Take the first one as the config
                let config = params[0] as ISystemTextElementConfig;
                if ( Utilities.exists( config.style ) ) {
                    return new PixiSystemTextElement( config.text, undefined, undefined, undefined, config.style );
                } else {
                    return new PixiSystemTextElement( config.text, config.font, config.fill, config.hAlign, undefined );
                }
            } else {
                throw new Error( "PixiSystemTextElementFactory::Construct Expects [config: ISystemTextElementConfig] in parameters." );
            }
        }
    }
}