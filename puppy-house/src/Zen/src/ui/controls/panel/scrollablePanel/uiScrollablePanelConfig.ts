/// <reference path="../uiPanelConfig.ts" />
/// <reference path="./uiScrollablePanel.ts" />

module Zen {

    /**
     * Configuration for a UI Scrollable Panel control.
     */
    export class UIScrollablePanelConfig extends UIPanelConfig {

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.layout?.scrollbars !== undefined ) {
                this.layoutInformation.scrollbars = new UIPanelScrollbarInfo();
                this.layoutInformation.scrollbars.configureFromJson( jsonConfiguration.layout.scrollbars );
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( UIScrollablePanelConfig, UIScrollablePanel, "uiScrollablePanel" ) );
}