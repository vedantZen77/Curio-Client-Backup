module Zen {

    /**
     * Represents the base configuration for all text components.
     */
    export interface ITextComponentConfig extends BaseComponentConfig {

        /**
         * The text for this component. Optional. Default: ""
         */
        text: string;

        /**
         * The string representation of the font for this component. Required.
         */
        font: string;

        /**
         * The client area width. Optional.
         */
        clientAreaWidth: number;

        /**
         * The client area height. Optional.
         */
        clientAreaHeight: number;

        /**
         * The horizontal text alignment. Optional.
         */
        hAlign: HorizontalAlignment;

        /**
         * The vertical text alignment. Optional.
         */
        vAlign: VerticalAlignment;

        /**
         * The maximum width before wrapping text for this component. Optional.
         */
        wordWrapWidth: number;
    }
}