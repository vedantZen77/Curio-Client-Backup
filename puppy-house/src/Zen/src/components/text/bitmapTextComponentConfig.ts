/// <reference path="baseTextComponentConfig.ts" />

module Zen {

    /**
     * Represents the configuration for a sprite component.
     */
    export class BitmapTextComponentConfig extends BaseTextComponentConfig {

        /**
         * The tint of this text component. Optional. Default: white
         */
        public tint: Color;

        /**
         * The glyph map to use for the bitmapped font
         */
        public glyphMapFilter: IGlyphMapEntry[];

        /**
         * Creates a new configuration from the provided fields.
         * @param text The text of this component.
         * @param font The font of this component.
         * @param hAlign The horizontal alignment of this component.
         * @param tint The color of this component.
         */
        public static fromFields( text: string, font?: string, hAlign?: HorizontalAlignment, tint?: string | number ): BitmapTextComponentConfig {
            let comp = new BitmapTextComponentConfig();
            comp.populateFields( text, font, hAlign );

            if ( tint !== undefined ) {
                if ( typeof tint === "number" ) {
                    comp.tint = Color.fromNumber( tint );
                } else {
                    comp.tint = Color.fromString( tint );
                }
            }

            return comp as BitmapTextComponentConfig;
        }

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.font ) ) {
                this.font = String( jsonConfiguration.font );
            } else {
                throw new MissingConfigFieldError( this, this.name, "font", "BitmapTextComponentConfig requires font to be present." );
            }

            if ( Utilities.exists( jsonConfiguration.tint ) ) {
                if ( typeof jsonConfiguration.tint === "number" ) {
                    this.tint = Color.fromNumber( jsonConfiguration.tint );
                } else {
                    this.tint = Color.fromString( jsonConfiguration.tint );
                }
            }

            if ( Utilities.exists( jsonConfiguration.glyphMapFilter ) ) {
                this.glyphMapFilter = jsonConfiguration.glyphMapFilter;
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( BitmapTextComponentConfig, BitmapTextComponent, "bitmapText" ) );
}
