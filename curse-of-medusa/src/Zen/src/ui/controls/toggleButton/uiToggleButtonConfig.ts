/// <reference path="../button/uiButtonConfig.ts" />

module Zen {

    /**
     * Configuration for a UIToggleButton control.
     */
    export class UIToggleButtonConfig extends UIButtonConfig {

        /**
         * Message code that gets posted when this control gets toggled.
         */
        public postMessagesToggle: string[] = [];

        /**
         * Message code that gets posted when this control gets untoggled.
         */
        public postMessagesUntoggle: string[] = [];

        /**
         * Messages that will be listened for, that when received, will select
         * this UIToggleButton.
         */
        public selectOnMessages: string[];

        /**
         * Messages that will be listened for, that when received, will deselect
         * this UIToggleButton.
         */
        public deselectOnMessages: string[];

        /**
         * Messages that will be listened for, that when received, will toggle
         * this UIToggleButton.
         */
        public toggleOnMessages: string[];

        /**
         * Initial selected state of this toggle button.
         */
        public selected: boolean = false;

        /**
         * When true, when a toggle button is clicked when already selected and part of a radio group,
         * it will allowed to be deselected. If false, it will remain selected.
         */
        public allowToggleWithRadioGroup: boolean = true;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Post messages
            this.postMessagesToggle = jsonConfiguration.postMessagesToggle;
            this.postMessagesUntoggle = jsonConfiguration.postMessagesUntoggle;

            // Select on messages
            if ( Utilities.exists( jsonConfiguration.selectOnMessages ) ) {
                this.selectOnMessages = jsonConfiguration.selectOnMessages;
            }

            // Deselect on messages
            if ( Utilities.exists( jsonConfiguration.deselectOnMessages ) ) {
                this.deselectOnMessages = jsonConfiguration.deselectOnMessages;
            }

            // Toggle on messages
            if ( Utilities.exists( jsonConfiguration.toggleOnMessages ) ) {
                this.toggleOnMessages = jsonConfiguration.toggleOnMessages;
            }

            // Initial selected state
            if ( Utilities.exists( jsonConfiguration.selected ) ) {
                this.selected = Boolean( jsonConfiguration.selected );
            }

            // Allow toggle with radio group
            if ( Utilities.exists( jsonConfiguration.allowToggleWithRadioGroup ) ) {
                this.allowToggleWithRadioGroup = Boolean( jsonConfiguration.allowToggleWithRadioGroup );
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( UIToggleButtonConfig, UIToggleButton, "uiToggleButton" ) );
}