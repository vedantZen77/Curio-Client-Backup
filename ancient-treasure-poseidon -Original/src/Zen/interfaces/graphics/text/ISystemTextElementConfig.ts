module Zen {

    /**
     * Represents the configuration for a system text element. Should be passed in the parameter when
     * calling RenderManager.createAdapterObject<ISystemTextElement>(AdapterObjectType.SYSTEM_TEXT_ELEMENT, config);
     */
    export interface ISystemTextElementConfig {

        /** The text of the element. Required. */
        text: string;

        /** The style of the element. If used, font, fill and hAlign should be undefined. */
        style?: any;

        /** The font of the element. If used, style should be undefined. */
        font?: string;

        /** The fill type of the element. If used, style should be undefined. */
        fill?: FillType;

        /** The horizontal alignment of the element. If used, style should be undefined. */
        hAlign?: HorizontalAlignment;
    }
}