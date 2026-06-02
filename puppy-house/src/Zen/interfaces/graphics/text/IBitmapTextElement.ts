module Zen {

    /**
     * Represents a bitmap text element, which is the underlying graphical
     * element included in components which are rendered to the screen.
     */
    export interface IBitmapTextElement extends ITextElement {

        /**
         * The tint used for this text element.
         */
        tint: number;

        /**
         * The text width used for this text element.
         */
        textWidth: number;

        /**
         * The text height used for this text element.
         */
        textHeight: number;
    }
}