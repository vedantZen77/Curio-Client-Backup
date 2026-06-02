module Zen {

    /**
     * Represents the configuration for an instance of the FitDisplayComponentToTextSizeBehavior class. 
     * This behavior will fit a display component size to fit a uiLabel text's component size
     * that triggered the behavior.
     */
    export class FitDisplayComponentToTextSizeBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Target UILabel that this owning game object will match its size 
         */
        public targetUILabelName: string;

        /**
         * The name of the display component that will change size to match target text area size
         */
        public displayComponentName: string;

        /**
         * Horizontal padding. Padding is added to the label's text component size 
         */
        public paddingX: number;

        /**
         * Vertical padding. Padding is added to the label's text component size 
         */
        public paddingY: number;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.targetUILabelName ) ) {
                this.targetUILabelName = jsonConfiguration.targetUILabelName;
            }

            if ( Utilities.exists( jsonConfiguration.displayComponentName ) ) {
                this.displayComponentName = jsonConfiguration.displayComponentName;
            }

            if ( Utilities.exists( jsonConfiguration.paddingX ) ) {
                this.paddingX = jsonConfiguration.paddingX;
            }

            if ( Utilities.exists( jsonConfiguration.paddingY ) ) {
                this.paddingY = jsonConfiguration.paddingY;
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory(
        new BehaviorFactory( FitDisplayComponentToTextSizeBehaviorConfig, FitDisplayComponentToTextSizeBehavior, "fitDisplayComponentToTextSize" ) );

}