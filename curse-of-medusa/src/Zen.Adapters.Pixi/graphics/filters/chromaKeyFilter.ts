/// <reference path="baseFilter.ts" />

module Zen {

    /**
     * Represents a filter to be used for masking by color.
     */
    export class PixiChromaKeyFilter extends PixiBaseFilter {

        // Note: This is stored as a string to prevent the borking of floating point numbers by JavaScript before passing it to the shader.
        private _chromaLevel: string = "0.8";
        private _colorChannel: ColorChannel = ColorChannel.GREEN;
        private _fragmentShaderSource: string = "";

        /**
         * Creates a new instance of a chroma key filter.
         * @param chromaLevel string representation of a float used to determine how much of the active channel
         *     to compare the rest of the color info for masking.
         *     NOTE: this can have a direct impact on the padding of this shader. Default: 0.8
         * @param colorChannel The channel to be used as a transparency mask in the image. Default: ColorChannel.GREEN
         */
        public constructor( chromaLevel: string = "0.8", colorChannel: ColorChannel = ColorChannel.GREEN ) {
            super();

            this._chromaLevel = chromaLevel;
            this._colorChannel = colorChannel;

            this.generateFragmentShaderSource();
            this._internalFilter = new PIXI.Filter( undefined, this._fragmentShaderSource );
        }

        // if PIXI.Filter had a destroy we would call it in destroy.  The baseclass takes care of removing the reference
        // public destroy(): void {
        //     super.destroy();
        // }

        /**
         * Gets the active color channel.
         */
        public get colorChannel(): ColorChannel {
            return this._colorChannel;
        }

        /**
         * Gets the active color channel.
         * @param value The color channel to be set.
         */
        public set colorChannel( value: ColorChannel ) {
            this._colorChannel = value;
            this._isDirty = true;
        }

        /**
         * Gets the chroma level used for this filter.
         */
        public get chromaLevel(): string {
            return this._chromaLevel;
        }

        /**
         * Sets the chromaLevel used for this filter
         * @param value A string representation of a float (0-1)
         */
        public set chromaLevel( value: string ) {
            this._chromaLevel = value;
            this._isDirty = true;
        }

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            this.generateFragmentShaderSource();
            this._internalFilter = new PIXI.Filter( undefined, this._fragmentShaderSource );
        }

        private generateFragmentShaderSource(): void {
            let primaryChannel = "r";
            let secondaryChannel = "g";
            let targetChannel = "b";

            switch ( this._colorChannel ) {
                default:
                case ColorChannel.RED:
                    primaryChannel = "g";
                    secondaryChannel = "b";
                    targetChannel = "r";
                    break;
                case ColorChannel.GREEN:
                    primaryChannel = "r";
                    secondaryChannel = "b";
                    targetChannel = "g";
                    break;
                case ColorChannel.BLUE:
                    primaryChannel = "r";
                    secondaryChannel = "g";
                    targetChannel = "b";
                    break;
            }

            this._fragmentShaderSource = `varying vec2 vTextureCoord;
            uniform sampler2D uSampler;

            void main() {
              vec3 bg = vec3( 0.0, 0.0, 0.0 );
              vec4 fg = texture2D( uSampler, vTextureCoord );
              float maxColor = max( fg.` + primaryChannel + `, fg.` + secondaryChannel + ` );
              float k = clamp( ( fg.` + targetChannel + ` - maxColor ) * 5.0, 0.0, 1.0 );
              float dg = fg.` + targetChannel + `;
              fg.` + targetChannel + ` = min( fg.` + targetChannel + `, maxColor * ` + this._chromaLevel + ` );
              fg += dg - fg.` + targetChannel + `;
              gl_FragColor = vec4( mix( fg.rgb, bg, k ), 1.0 - k );
            }`;

            this._fragmentShaderSource = this.compressString( this._fragmentShaderSource );
        }

        private compressString( source: string ): string {
            return source.split( "\n" ).reduce( ( c, a ) => c.trim() + a.trim() + "\n" ).trim();
        }
    }
}
