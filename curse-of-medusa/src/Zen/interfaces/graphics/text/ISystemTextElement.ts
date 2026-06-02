module Zen {

    /**
     * Represents a system text element, which is the underlying graphical
     * element included in components which are rendered to the screen.
     * When requesting from RenderManager.createAdapterObject, a ISystemTextElementConfig
     * should be passed in the params argument.
     */
    export interface ISystemTextElement extends ITextElement {

        /**
         * The fill style used for this element.
         */
        fill: FillType;

        /**
         * The css style used for this element.
         */
        style: any;
    }
}