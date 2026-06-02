module Zen {

    /**
     * Represents configuration for a base text component.
     */
    export abstract class BaseTextComponentConfig extends BaseComponentConfig {

        /**
         * The text for this component. Optional. Default: ""
         */
        public text: string;

        /**
         * The string representation of the font for this component. Required.
         */
        public font: string;

        /**
         * The client area width. Optional.
         */
        public clientAreaWidth: number;

        /**
         * The client area height. Optional.
         */
        public clientAreaHeight: number;

        /**
         * The horizontal text alignment. Optional.
         */
        public hAlign: HorizontalAlignment;

        /**
         * The vertical text alignment. Optional.
         */
        public vAlign: VerticalAlignment;

        /**
         * The maximum width before wrapping text for this component. Optional.
         */
        public wordWrapWidth: number;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.clientAreaWidth !== undefined ) {
                this.clientAreaWidth = jsonConfiguration.clientAreaWidth as number;
            }

            if ( jsonConfiguration.clientAreaHeight !== undefined ) {
                this.clientAreaHeight = jsonConfiguration.clientAreaHeight as number;
            }
            
            if ( jsonConfiguration.text !== undefined ) {
                this.text = String( jsonConfiguration.text );
            }

            if ( jsonConfiguration.hAlign !== undefined ) {
                this.hAlign = jsonConfiguration.hAlign as HorizontalAlignment;
            }

            if ( jsonConfiguration.vAlign !== undefined ) {
                this.vAlign = jsonConfiguration.vAlign as VerticalAlignment;
            }

            if ( jsonConfiguration.wordWrapWidth !== undefined ) {
                this.wordWrapWidth = jsonConfiguration.wordWrapWidth as number;
            }
        }

        /**
         * Populates the fields of this configuration with the provided values.
         * @param text The text of this component.
         * @param font The font of this component.
         * @param hAlign The horizontal alignment of this component.
         */
        protected populateFields( text: string, font?: string, hAlign?: HorizontalAlignment ): void {
            this.text = text;
            if ( font !== undefined ) {
                this.font = font;
            }

            if ( hAlign !== undefined ) {
                this.hAlign = hAlign;
            }
        }
    }
}