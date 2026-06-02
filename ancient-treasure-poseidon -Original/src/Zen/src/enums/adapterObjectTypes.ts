module Zen {

    /**
     * An enumeration containing known adapter object types.
     */
    export enum AdapterObjectType {

        /**
         * Creates and returns an IAnimatedSprite.
         * Expects [frameIds: string[]] in parameters.
         */
        ANIMATED_SPRITE = "AnimatedSprite",

        /**
         * Creates and returns an IClippingObject.
         * Expects [mask: IShape] in parameters.
         */
        CLIPPING_OBJECT = "ClippingObject",

        /**
         * Creates and returns an IFilter with proper underlying types.
         * Expects [config:GlowFilterComponentConfig] in parameters
         */
        FILTER_GLOW = "GlowFilter",

        /**
         * Creates and returns an IFilter with proper underlying types.
         * Expects [config:BloomFilterComponentConfig] in parameters
         */
        FILTER_BLOOM = "BloomFilter",

        /**
         * Creates and returns an IFilter with proper underlying types.
         * Expects [config:BlurFilterComponentConfig] in parameters
         */
        FILTER_BLUR = "BlurFilter",

        /**
         * Creates and returns an IDisplacementFilter with proper underlying types.
         * Expects [sprite: ISprite] in parameters.
         */
        FILTER_DISPLACEMENT = "DisplacementFilter",

        /**
         * Creates and returns an IGraphicsObject.
         * Expects no parameters.
         */
        GRAPHICS_OBJECT = "GraphicsObject",

        /**
         * Creates and returns an INineSlicePlane.
         * Expects [texture:ITexture, left:number, top:Number, right:number, bottom: number] in parameters.
         */
        NINE_SLICE_PLANE = "NineSlicePlane",

        /**
         * Creates and returns an ISpineAnimation.
         * Expects [asset: Zen.Asset, animationId?: string, loop?: boolean, timeScale?: number] in parameters.
         */
        SPINE_ANIMATION = "SpineAnimation",

        /**
         * Creates and returns an ISpineEventHandler.
         * Expects [animation:SpineAnimationComponent] in parameters.
         */
        SPINE_EVENT_HANDLER = "SpineEventHandler",

        /**
         * Expects [assetName:string] in parameters.
         */
        TEXTURE = "Texture",

        /**
         * Expects [text: string, font: string, hAlign: HorizontalAlignment] in parameters.
         */
        BITMAP_TEXT_ELEMENT = "BitmapTextElement",

        /**
         * Expects [config: ISystemTextElementConfig] in parameters.
         */
        SYSTEM_TEXT_ELEMENT = "SystemTextElement",

        /**
         * Expects [texture: ITexture, width: number, height: number] in parameters.
         */
        TILING_SPRITE = "TilingSprite",

        /**
         * Expects no parameters.
         */
        INTERNAL_DISPLAY_OBJECT = "InternalDisplayObject",

        /**
         * Expects [shape: Zen.Rectangle] in parameters.
         */
        SHAPE_RECTANGLE = "RectangleShape",

        /**
         * Creates and returns an ISprite.
         * Expects [texture:ITexture] in parameters.
         */
        SPRITE = "Sprite",

        /**
         * Expects [path: string] in parameters.
         */
        VIDEO_CLIP = "VideoClip",
    }
}