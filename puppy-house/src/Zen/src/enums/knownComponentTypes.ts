module Zen {

    /**
     * The names of known component types.
     */
    export enum KnownComponentTypeNames {

        /**
         * This should be used for components whose types are not known to the core.
         */
        UNKNOWN = "Unknown",

        /**
         * Represents the type name for a sprite component.
         */
        SPRITE = "Sprite",

        /**
         * Represents the type name for a nine slice component.
         */
        NINE_SLICE = "NineSlice",

        /**
         * Represents the type name for a system text component.
         */
        SYSTEM_TEXT = "SystemText",

        /**
         * Represents the type name for a bitmap text component.
         */
        BITMAP_TEXT = "BitmapText",

        /**
         * Represents the type name for an animation component.
         */
        ANIMATION = "Animation"
    }
}