/// <reference path="baseTextComponentConfig.ts" />

module Zen {

    /**
     * Represents the configuration for a system text component.
     */
    export class SystemTextComponentConfig extends BaseTextComponentConfig {

        /**
         * The fill for this component. Optional.
         */
        public fill: FillType;

        /**
         * The style for this component. Optional.
         */
        public style: any;

        /**
         * Creates a new configuration from the provided fields.
         * @param text The text of this component.
         * @param font The font of this component.
         * @param hAlign The horizontal alignment of this component.
         * @param style The style of this component.
         * @param fill The fill of this component.
         */
        public static fromFields( text: string, font?: string, hAlign?: HorizontalAlignment, style?: any, fill?: FillType ): SystemTextComponentConfig {
            let comp = new SystemTextComponentConfig();
            comp.populateFields( text, font, hAlign );

            if ( style !== undefined ) {
                comp.style = style;
            }

            if ( fill !== undefined ) {
                comp.fill = fill;
            }

            return comp as SystemTextComponentConfig;
        }

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.fill ) ) {
                this.fill = jsonConfiguration.fill;
            }

            if ( Utilities.exists( jsonConfiguration.style ) ) {
                this.style = jsonConfiguration.style as any;

                if ( !Utilities.exists( this.style.fontFamily ) ) {
                    throw new MissingConfigFieldError( this, this.name, "style.fontFamily",
                        "SystemTextComponentConfig requires style.fontFamily to be present when a style is provided." );
                }
            } else {
                if ( !Utilities.exists( jsonConfiguration.font ) ) {
                    throw new MissingConfigFieldError( this, this.name, "font",
                        "SystemTextComponentConfig requires font to be present if no 'style' parameter is given." );
                } else {
                    this.font = String( jsonConfiguration.font );
                }
            }

        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( SystemTextComponentConfig, SystemTextComponent, "systemText" ) );
}
