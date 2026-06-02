/// <reference path="colorConstants.ts" />

module Zen {

    /**
     * Represents a color in Zen, composed of four color channels: red, green, blue and alpha. Each channel is represented by an integer value
     * between 0-255. This class can convert to and from color strings as well as integers.
     */
    export class Color {

        private _r: number;
        private _g: number;
        private _b: number;
        private _a: number;

        /**
         * Creates a new color using the RGBA values provided.
         * @param red The red value [0-255]. Optional. Default: 0
         * @param green The green value [0-255]. Optional. Default: 0
         * @param blue The blue value [0-255]. Optional. Default: 0
         * @param alpha The alpha value [0-255]. Optional. Default: 255
         */
        public constructor( red: number = 0, green: number = 0, blue: number = 0, alpha: number = 255 ) {
            this._r = red;
            this._g = green;
            this._b = blue;
            this._a = alpha;
        }

        /**
         * Creates a new color from the provided color string. The string can be in one of the following hexadecimal formats:
         * * #RGB, #ARGB, #RRGGBB, #AARRGGBB
         * 
         * Color names (such as "red") do not work, and thus will throw an error as they are not processed or available.
         * @param colorStr The string to be parsed into a color.
         * @returns A color created from the provided string.
         */
        public static fromString( colorStr: string ): Color {
            if ( /^#([A-Fa-f0-9]{3,4}){1,2}$/.test( colorStr ) ) {
                let sanitized = colorStr.replace( "#", "" );
                let parts: string[] = [];
                let tempParts = sanitized.split( "" );

                if ( tempParts.length === 3 ) {
                    parts = ["f", "f", tempParts[0], tempParts[0], tempParts[1], tempParts[1], tempParts[2], tempParts[2]];
                } else if ( tempParts.length === 4 ) {
                    parts = [tempParts[0], tempParts[0], tempParts[1], tempParts[1], tempParts[2], tempParts[2], tempParts[3], tempParts[3]];
                } else if ( tempParts.length === 6 ) {
                    parts = tempParts;
                    parts.unshift( "f" );
                    parts.unshift( "f" );
                } else if ( tempParts.length === 8 ) {
                    parts = tempParts;
                } else {
                    throw new Error( "Invalid number of elements in color string: " + tempParts.length );
                }

                let colorInt = parseInt( parts.join( "" ), 16 );

                // tslint:disable: no-bitwise
                let r = colorInt >> Color32ChannelBitOffset.RED & colorChannelMax;
                let g = colorInt >> Color32ChannelBitOffset.GREEN & colorChannelMax;
                let b = colorInt >> Color32ChannelBitOffset.BLUE & colorChannelMax;
                let a = colorInt >> Color32ChannelBitOffset.ALPHA & colorChannelMax;
                // tslint:enable: no-bitwise
                return new Color( r, g, b, a );
            } else {
                throw new Error( "Cannot convert to color. Invalid hexadecimal value." );
            }
        }

        /**
         * Convers a number to string. Should be in ARGB or RGB format. Ex: 0xAARRGGBB or 0xRRGGBB. See parameter information.
         * @param colorNumber The 24 or 32-bit integer representing the color to extract from.
         * @param depth Indicates whether the integer passed is a 24- or 32-bit integer. Alpha defaults to 255 for 16-bit integers.
         * @returns A color created from the provided integer.
         */
        public static fromNumber( colorNumber: number, depth: ColorDepth = ColorDepth.DEPTH_32 ): Color {
            // tslint:disable: no-bitwise
            let a: number;
            let r = colorNumber >> Color32ChannelBitOffset.RED & colorChannelMax;
            let g = colorNumber >> Color32ChannelBitOffset.GREEN & colorChannelMax;
            let b = colorNumber >> Color32ChannelBitOffset.BLUE & colorChannelMax;

            if ( depth === ColorDepth.DEPTH_32 ) {
                a = colorNumber >> Color32ChannelBitOffset.ALPHA & colorChannelMax;
            } else {
                a = colorChannelMax;
            }

            return new Color( r, g, b, a );
            // tslint:enable: no-bitwise
        }

        /**
         * Converts this color to a string.
         * @param stringType Indicates the type of string to be generated.
         * @returns The string representation of this color.
         */
        public toString( stringType: ColorStringFormat = ColorStringFormat.HEXADECIMAL_CSS ): string {
            let toHex = ( num: number ) => StringUtilities.pad( num.toString( 16 ), 2 );

            let rgb = toHex( this._r ) + toHex( this._g ) + toHex( this._b );

            if ( stringType === ColorStringFormat.HEXADECIMAL_CSS ) {
                return "#" + rgb;
            } else {
                return "0x" + toHex( this._a ) + rgb;
            }
        }

        /**
         * Converts this color to a hex humber format.
         * @returns This color in hex number format (0xAARRGGBB).
         */
        public toNumber(): number {
            // tslint:disable: no-bitwise
            let b = this._b & 0xFF;
            let g = this._g & 0xFF;
            let r = this._r & 0xFF;
            let a = this._a & 0xFF;

            return ( a << Color32ChannelBitOffset.ALPHA ) | ( r << Color32ChannelBitOffset.RED ) |
                ( g << Color32ChannelBitOffset.GREEN ) | ( b << Color32ChannelBitOffset.BLUE );
            // tslint:enable: no-bitwise
        }

        // NOTE: Though this breaks convention, putting the color shortcuts here so the class is easier to read overall.

        /**
         * The color black. [0, 0, 0, 255]
         */
        public static get black(): Color {
            return new Color( 0, 0, 0, 255 );
        }

        /**
         * The color white. [255, 255, 255, 255]
         */
        public static get white(): Color {
            return new Color( 255, 255, 255, 255 );
        }

        /**
         * The color transparent. [0, 0, 0, 0]
         */
        public static get transparent(): Color {
            return new Color( 0, 0, 0, 0 );
        }

        /**
         * The color grey. [128, 128, 128, 255]
         */
        public static get grey(): Color {
            return new Color( 128, 128, 128, 255 );
        }

        /**
         * The color red. [255, 0, 0, 255]
         */
        public static get red(): Color {
            return new Color( 255, 0, 0, 255 );
        }

        /**
         * The color green. [0, 255, 0, 255]
         */
        public static get green(): Color {
            return new Color( 0, 255, 0, 255 );
        }

        /**
         * The color blue. [0, 0, 255, 255]
         */
        public static get blue(): Color {
            return new Color( 0, 0, 255, 255 );
        }

        /**
         * Gets the red value for this color instance.
         * @returns The red value for this color instance.
         */
        public get r(): number {
            return this._r;
        }

        /**
         * Sets the red value for this color instance.
         * @param value The new red value for this color, clamped between 0 and 255.
         */
        public set r( value: number ) {
            this._r = NumberUtilities.clamp( value, 0, 255 );
        }

        /**
         * Gets the green value for this color instance.
         * @returns The green value for this color instance.
         */
        public get g(): number {
            return this._g;
        }

        /**
         * Sets the green value for this color instance.
         * @param value The new green value for this color, clamped between 0 and 255.
         */
        public set g( value: number ) {
            this._g = NumberUtilities.clamp( value, 0, 255 );
        }

        /**
         * Gets the blue value for this color instance.
         * @returns The blue value for this color instance.
         */
        public get b(): number {
            return this._b;
        }

        /**
         * Sets the blue value for this color instance.
         * @param value The new blue value for this color, clamped between 0 and 255.
         */
        public set b( value: number ) {
            this._b = NumberUtilities.clamp( value, 0, 255 );
        }

        /**
         * Gets the alpha value for this color instance.
         * @returns The alpha value for this color instance.
         */
        public get a(): number {
            return this._a;
        }

        /**
         * Sets the alpha value for this color instance.
         * @param value The new alpha value for this color, clamped between 0 and 255.
         */
        public set a( value: number ) {
            this._a = NumberUtilities.clamp( value, 0, 255 );
        }
    }
}