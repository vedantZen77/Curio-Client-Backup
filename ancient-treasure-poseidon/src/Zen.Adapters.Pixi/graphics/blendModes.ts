module Zen {

    /**
     * The various blend modes used for graphics
     */
    export enum PixiBlendMode {

        /** Normal */
        NORMAL = PIXI.BLEND_MODES.NORMAL,

        /** Add */
        ADD = PIXI.BLEND_MODES.ADD,

        /** Multiply */
        MULTIPLY = PIXI.BLEND_MODES.MULTIPLY,

        /** Screen */
        SCREEN = PIXI.BLEND_MODES.SCREEN,

        /** Overlay */
        OVERLAY = PIXI.BLEND_MODES.OVERLAY,

        /** Darken */
        DARKEN = PIXI.BLEND_MODES.DARKEN,

        /** Lighten */
        LIGHTEN = PIXI.BLEND_MODES.LIGHTEN,

        /** Color Dodge */
        COLOR_DODGE = PIXI.BLEND_MODES.COLOR_DODGE,

        /** Color Burn */
        COLOR_BURN = PIXI.BLEND_MODES.COLOR_BURN,

        /** Hard Light */
        HARD_LIGHT = PIXI.BLEND_MODES.HARD_LIGHT,

        /** Soft Light */
        SOFT_LIGHT = PIXI.BLEND_MODES.SOFT_LIGHT,

        /** Difference */
        DIFFERENCE = PIXI.BLEND_MODES.DIFFERENCE,

        /** Exclusion */
        EXCLUSION = PIXI.BLEND_MODES.EXCLUSION,

        /** Hue */
        HUE = PIXI.BLEND_MODES.HUE,

        /** Saturation */
        SATURATION = PIXI.BLEND_MODES.SATURATION,

        /** Color */
        COLOR = PIXI.BLEND_MODES.COLOR,

        /** Luminosity */
        LUMINOSITY = PIXI.BLEND_MODES.LUMINOSITY
    }

    /** Utility class with helper functions for blend modes */
    export class PixiBlendModeUtilities {
    
        /**
         * Converts a blend mode enum to a string
         * @param blendMode Blend mode enum
         * @returns The blend mode string
         */
        public static getString( blendMode: PixiBlendMode ): string {
            switch ( blendMode ) {
                case PixiBlendMode.MULTIPLY:
                    return "multiply";
                case PixiBlendMode.ADD:
                    return "add";
                case PixiBlendMode.SCREEN:
                    return "screen";
                case PixiBlendMode.OVERLAY:
                    return "overlay";
                case PixiBlendMode.DARKEN:
                    return "darken";
                case PixiBlendMode.LIGHTEN:
                    return "lighten";
                case PixiBlendMode.COLOR_DODGE:
                    return "colordodge";
                case PixiBlendMode.COLOR_BURN:
                    return "colorburn";
                case PixiBlendMode.HARD_LIGHT:
                    return "hardlight";
                case PixiBlendMode.SOFT_LIGHT:
                    return "softlight";
                case PixiBlendMode.DIFFERENCE:
                    return "difference";
                case PixiBlendMode.EXCLUSION:
                    return "exclusion";
                case PixiBlendMode.HUE:
                    return "hue";
                case PixiBlendMode.SATURATION:
                    return "saturation";
                case PixiBlendMode.COLOR:
                    return "color";
                case PixiBlendMode.LUMINOSITY:
                    return "luminosity";
                default:
                    throw new Error( "BlendModeUtilities::getString() - Unrecognized blend mode: " + blendMode );
            }
        }

        /**
         * Converts a blend mode string to an enum
         * @param blendMode Blend mode string
         * @returns The blend mode enum
         */
        public static getBlendMode( blendMode: string ): PixiBlendMode {
            switch ( blendMode.toLowerCase() ) {
                case "multiply":
                    return PixiBlendMode.MULTIPLY;
                case "add":
                    return PixiBlendMode.ADD;
                case "screen":
                    return PixiBlendMode.SCREEN;
                case "overlay":
                    return PixiBlendMode.OVERLAY;
                case "darken":
                    return PixiBlendMode.DARKEN;
                case "lighten":
                    return PixiBlendMode.LIGHTEN;
                case "colordodge":
                    return PixiBlendMode.COLOR_DODGE;
                case "colorburn":
                    return PixiBlendMode.COLOR_BURN;
                case "hardlight":
                    return PixiBlendMode.HARD_LIGHT;
                case "softlight":
                    return PixiBlendMode.SOFT_LIGHT;
                case "difference":
                    return PixiBlendMode.DIFFERENCE;
                case "exclusion":
                    return PixiBlendMode.EXCLUSION;
                case "hue":
                    return PixiBlendMode.HUE;
                case "saturation":
                    return PixiBlendMode.SATURATION;
                case "color":
                    return PixiBlendMode.COLOR;
                case "luminosity":
                    return PixiBlendMode.LUMINOSITY;
                default:
                    throw new Error( "BlendModeUtilities::getBlendMode() - Unrecognized blend mode: " + blendMode );
            }
        }
    }
}