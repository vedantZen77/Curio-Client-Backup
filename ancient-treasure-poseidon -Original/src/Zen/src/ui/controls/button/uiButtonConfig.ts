/// <reference path="../panel/uiPanelConfig.ts" />

module Zen {

    /**
     * Configuration for a UI Panel control.
     */
    export class UIButtonConfig extends UIPanelConfig {

        /**
         * (Optional) Name of radio group this button should belong to. Should it exist, button will act as a radio button.
         */
        public radioGroup: string;

        /**
         * (Optional) Message to post when the button is clicked.  If this is set then it overrides the default UIButton.BUTTON_CLICKED
         * messages sent.
         */
        public clickMessage: string;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.radioGroup ) ) {
                this.radioGroup = jsonConfiguration.radioGroup;
            }

            if ( Utilities.exists( jsonConfiguration.clickMessage ) ) {
                this.clickMessage = jsonConfiguration.clickMessage;
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( UIButtonConfig, UIButton, "uiButton" ) );
}