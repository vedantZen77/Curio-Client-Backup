module Zen {

    /**
     * Represents a text component, which is used to render text to the screen.
     */
    export interface ITextComponent extends IComponent {

        /**
         * The text string value.
         */
        text: string;

        /**
         * The font name.
         */
        font: string;

        /**
         * The horizontal alignment.
         */
        hAlign: HorizontalAlignment;

        /**
         * The vertical alignment.
         */
        vAlign: VerticalAlignment;

        /**
         * The maximum text width.
         */
        wordWrapWidth: number;
    }
}