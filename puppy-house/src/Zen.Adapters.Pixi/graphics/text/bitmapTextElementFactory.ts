module Zen {

    /**
     * A factory used to create PixiBitmapTextElements.
     */
    export class PixiBitmapTextElementFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.BITMAP_TEXT_ELEMENT;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): PixiBitmapTextElement {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length === 3 ) {

                // Take the first one as the text
                let text = params[0] as string;

                // The font
                let font = params[1] as string;

                // The horizontal alignment.
                let hAlign = params[2] as HorizontalAlignment;
                return new PixiBitmapTextElement( text, font, hAlign );
            } else {
                throw new Error( "PixiBitmapTextElementFactory::Construct Expects [text: string, font: string, hAlign: HorizontalAlignment] in parameters." );
            }
        }
    }
}