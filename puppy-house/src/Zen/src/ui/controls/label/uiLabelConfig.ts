/// <reference path="../uiControlConfig.ts" />

module Zen {

    /**
     * Configuration for a UI Panel control.
     */
    export class UILabelConfig extends UIControlConfig {

        /**
         * The text for this component. Optional. Default: ""
         * If format is not NONE, Default 0
         */
        public text: string = "";

        /**
         * The string representation of the font for this component. Required.
         */
        public font: string;

        /**
         * The horizontal text alignment. Optional. Default: "left"
         */
        public hAlign: HorizontalAlignment = HorizontalAlignment.LEFT;

        /**
         * The vertical text alignment. Optional. Default: "top"
         */
        public vAlign: VerticalAlignment = VerticalAlignment.TOP;

        /**
         * The maximum width before wrapping text for this component. Optional.
         */
        public wordWrapWidth: number;

        /**
         * The fill for this component. Optional.
         */
        public fill: FillType;

        /**
         * The style for this component. Optional.
         */
        public style: any;

        /**
         * If true, text will be constrained within its configured size. Optional.
         * Default: false
         */
        public fitToSize: boolean = false;

        /**
         * How this label's text should be formatted.
         * Default: UITextFormat.NONE ("none")
         */
        public format: UITextFormat;

        /**
         * If true, hit area will be dynamic based on the text being displayed. Optional.
         * Default: false;
         */
        public dynamicHitArea: boolean = false;

        /**
         * If true, a message is posted each time the text is set. Optional.
         * Default: false
         */
        public notifyOnTextChanges: boolean = false;

        /**
         * When notifyOnTextChanges is true, text change messages will not occur during label interpolation (tweening) unless this flag is
         * also true.  Optional.  Default: false
         */
        public notifyDuringTweens: boolean = false;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.font ) ) {
                this.font = jsonConfiguration.font as string;
            }

            if ( Utilities.exists( jsonConfiguration.hAlign ) ) {
                this.hAlign = jsonConfiguration.hAlign as HorizontalAlignment;
            }

            if ( Utilities.exists( jsonConfiguration.vAlign ) ) {
                this.vAlign = jsonConfiguration.vAlign as VerticalAlignment;
            }

            if ( Utilities.exists( jsonConfiguration.wordWrapWidth ) ) {
                this.wordWrapWidth = jsonConfiguration.wordWrapWidth as number;
            }

            if ( Utilities.exists( jsonConfiguration.fill ) ) {
                this.fill = jsonConfiguration.fill;
            }

            if ( Utilities.exists( jsonConfiguration.style ) ) {
                this.style = jsonConfiguration.style as any;
            }

            this.fitToSize = Boolean( jsonConfiguration.fitToSize );

            this.dynamicHitArea = Boolean( jsonConfiguration.dynamicHitArea );

            this.notifyOnTextChanges = Boolean( jsonConfiguration.notifyOnTextChanges );

            this.notifyDuringTweens = Boolean( jsonConfiguration.notifyDuringTweens );

            if ( Utilities.exists( jsonConfiguration.format ) ) {
                this.format = jsonConfiguration.format;
            } else {
                this.format = UITextFormat.NONE;
            }

            if ( Utilities.exists( jsonConfiguration.text ) ) {
                this.text = String( jsonConfiguration.text );
            } else if ( this.format !== UITextFormat.NONE ) {

                // Change default text to a number if using a number format and no text is defined
                this.text = "0";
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

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( UILabelConfig, UILabel, "uiLabel" ) );
}