module Zen {

    /**
     * Provides utility methods for interacting with images.
     */
    export class ImageUtilities {

        /**
         * Generate a Base64 representation of an HTML image element. Used by the mechanism used to display the CSS background image so that
         * it can be initially managed by the asset manager and loaded without visual delays in rendering.
         * @param image The HTML image element to convert. Usually comes from deep within the texture element.
         * @param format The image format for the generated base64.
         * @returns A string of base64 image data that can be directly passed to the CSS.
         */
        public static getBase64FromImage( image: HTMLImageElement, format: string = "image/png" ): string {
            if ( !Utilities.exists( image ) ) {
                return undefined;
            }

            try {
                const canvas = document.createElement( "canvas" );
                canvas.width = image.width;
                canvas.height = image.height;
                const ctx = canvas.getContext( "2d" );
                ctx.drawImage( image, 0, 0 );
                return canvas.toDataURL( format );
            } catch ( e ) {
                return undefined;
            }
        }
    }
}