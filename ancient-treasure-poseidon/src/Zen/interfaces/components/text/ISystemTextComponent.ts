module Zen {

    /**
     * Defines a type for use with text component fills.
     */
    export type FillType = string | string[] | number | number[] | CanvasGradient | CanvasPattern;

    /**
     * Represents a system text component, which uses locally-installed fonts
     * to render text.
     */
    export interface ISystemTextComponent extends ITextComponent {

        /**
         * The style of this text component.
         */
        style: any;

        /**
         * The font fill property.
         */
        fill: FillType;
    }
}