module Zen {

    /**
     * Represents the configuration for a system text component, which uses locally-installed fonts
     * to render text.
     */
    export interface ISystemTextComponentConfig extends ITextComponentConfig {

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