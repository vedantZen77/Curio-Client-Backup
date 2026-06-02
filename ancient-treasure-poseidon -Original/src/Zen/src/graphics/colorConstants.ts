module Zen {

    /**
     * Represents the color bands that are used with the ChromeaKeyFilter.
     */
    export enum ColorChannel {
        /** The red component. */
        RED = "r",

        /** The green component. */
        GREEN = "g",

        /** The blue component. */
        BLUE = "b"
    }

    /**
     * Represents the available color depth values.
     */
    export enum ColorDepth {

        /**
         * 32-bit color depth (ARGB)
         */
        DEPTH_32 = 32,

        /**
         * 24-bit color depth (RGB)
         */
        DEPTH_24 = 24
    }

    /**
     * Represents the offset in bits for each color channels.
     */
    export enum Color32ChannelBitOffset {

        /**
         * The offset for the red channel.
         */
        RED = 16,

        /**
         * The offset for the green channel.
         */
        GREEN = 8,

        /**
         * The offset for the blue channel.
         */
        BLUE = 0,

        /**
         * The offset for the alpha channel.
         */
        ALPHA = 24
    }

    /**
     * Represents the available string formats for color string formats.
     */
    export enum ColorStringFormat {

        /**
         * A format represented by a pound prefix (#), followed by the hexadecimal value. Ex: #ff6600 (RGB) or #ffff6600 (ARGB)
         * Typically used in CSS.
         */
        HEXADECIMAL_CSS,

        /**
         * A format represented by a base-16 prefix (0x), followed by the hexadecimal value. Ex: 0xff6600 (RGB) or 0xffff6600 (ARGB)
         * Typically used in code.
         */
        HEXADECIMAL_INT
    }

    /**
     * The maximum value for a color channel.
     */
    export const colorChannelMax = 0xFF;
}