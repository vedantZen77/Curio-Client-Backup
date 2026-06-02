module Zen {

    /**
     * String versions of the texture wrap modes used for configuring
     * sprite textures and derivitives such as displacement maps.
     */
    export enum WrapModesStr {
        
        /**
         * String specifier for CLAMP wrap mode. This is the default
         * and fallback for non power of two textures.
         * Used in configuration files for human readability.
         */
        CLAMP = "CLAMP",

        /**
         * String specifier for REPEAT wrap mode. 
         * Available only to textures of dimensions that are power of 2.
         * Used in configuration files for human readability.
         */
        REPEAT = "REPEAT",

        /**
         * String specifier for MIRRORED_REPEAT wrap mode. 
         * Available only to textures of dimensions that are power of 2.
         * Used in configuration files for human readability.
         */        
        MIRRORED_REPEAT = "MIRRORED_REPEAT",
    }

    /**
     * Actual numerical enumerations of the texture wrapping modes used
     * in sprite and derived components.
     */
    export enum WrapModes {

        /**
         * Equivalent to WebGL CLAMP_TO_EDGE
         */
        CLAMP = 0,

        /**
         * Equivalent to WebGL REPEAT
         */        
        REPEAT,

        /**
         * Equivalent to WebGL MIRRORED_REPEAT
         */
        MIRRORED_REPEAT,
    }
}