module Zen {

    /**
     * Text interface.
     */
    export interface ITextElement extends IDisplayObject, IAdapterObject {

        /**
         * Reference to the string that represents the text that is displayed.
         */
        text: string;

        /**
         * The combined size style and name of the typeface used for displaying the text.
         */
        font: string;

        /**
         * Object holding the various properties used to display the text.
         */
        readonly properties: any;

        /**
         * The horizontal alignment style to use.
         */
        hAlign: HorizontalAlignment;

        /**
         * The size dimensions of the rendered text in pixels stored in a Vector2.
         */
        readonly dimensions: Vector2;

        /**
         * The width to be used for wordwrapping.
         */
        wordWrapWidth: number;
    }
}
