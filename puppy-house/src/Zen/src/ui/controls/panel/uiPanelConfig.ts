/// <reference path="../uiControlConfig.ts" />

module Zen {

    /**
     * Configuration for a UI Panel control.
     */
    export class UIPanelConfig extends UIControlConfig {

        /**
         * Layout information for this UIPanel control.
         */
        public layoutInformation: UILayoutInformation;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Create our layout information value object
            this.layoutInformation = new UILayoutInformation();

            // Has layout properties defined
            if ( Utilities.exists( jsonConfiguration.layout ) ) {

                // Layout mode
                if ( Utilities.exists( jsonConfiguration.layout.layoutMode ) ) {
                    this.layoutInformation.layoutMode = jsonConfiguration.layout.layoutMode;
                }

                // Horizontal flow
                if ( Utilities.exists( jsonConfiguration.layout.horizontalFlow ) ) {
                    this.layoutInformation.horizontalFlow = jsonConfiguration.layout.horizontalFlow;
                }

                // Vertical flow
                if ( Utilities.exists( jsonConfiguration.layout.verticalFlow ) ) {
                    this.layoutInformation.verticalFlow = jsonConfiguration.layout.verticalFlow;
                }

                // Horizontal align
                if ( Utilities.exists( jsonConfiguration.layout.horizontalAlignment ) ) {
                    this.layoutInformation.horizontalAlignment = jsonConfiguration.layout.horizontalAlignment;
                }

                // Vertical align
                if ( Utilities.exists( jsonConfiguration.layout.verticalAlignment ) ) {
                    this.layoutInformation.verticalAlignment = jsonConfiguration.layout.verticalAlignment;
                }

                // Horizontal origin
                if ( Utilities.exists( jsonConfiguration.layout.horizontalOrigin ) ) {
                    this.layoutInformation.horizontalOrigin = jsonConfiguration.layout.horizontalOrigin;
                }

                // Vertical origin
                if ( Utilities.exists( jsonConfiguration.layout.verticalOrigin ) ) {
                    this.layoutInformation.verticalOrigin = jsonConfiguration.layout.verticalOrigin;
                }

                // Overflow mode
                if ( Utilities.exists( jsonConfiguration.layout.overflowMode ) ) {
                    this.layoutInformation.overflowMode = jsonConfiguration.layout.overflowMode;
                }

                // Overflows x and y use the same as the base overflowMode unless overridden.
                this.layoutInformation.overflowXMode = this.layoutInformation.overflowMode;
                this.layoutInformation.overflowYMode = this.layoutInformation.overflowMode;

                // Overflow mode x
                if ( Utilities.exists( jsonConfiguration.layout.overflowXMode ) ) {
                    this.layoutInformation.overflowXMode = jsonConfiguration.layout.overflowXMode;
                }

                // Overflow mode y
                if ( Utilities.exists( jsonConfiguration.layout.overflowYMode ) ) {
                    this.layoutInformation.overflowYMode = jsonConfiguration.layout.overflowYMode;
                }

                // Flow priority
                if ( Utilities.exists( jsonConfiguration.layout.flowPriority ) ) {
                    this.layoutInformation.flowPriority = jsonConfiguration.layout.flowPriority;
                }

                // Wrap content
                if ( Utilities.exists( jsonConfiguration.layout.wrapContent ) ) {
                    this.layoutInformation.wrapContent = Boolean( jsonConfiguration.layout.wrapContent );
                }

                // Padding
                if ( Utilities.exists( jsonConfiguration.layout.padding ) ) {

                    // Top
                    if ( Utilities.exists( jsonConfiguration.layout.padding.top ) ) {
                        this.layoutInformation.padding.top = jsonConfiguration.layout.padding.top;
                    }

                    // Right
                    if ( Utilities.exists( jsonConfiguration.layout.padding.right ) ) {
                        this.layoutInformation.padding.right = jsonConfiguration.layout.padding.right;
                    }

                    // Bottom
                    if ( Utilities.exists( jsonConfiguration.layout.padding.bottom ) ) {
                        this.layoutInformation.padding.bottom = jsonConfiguration.layout.padding.bottom;
                    }

                    // Left
                    if ( Utilities.exists( jsonConfiguration.layout.padding.left ) ) {
                        this.layoutInformation.padding.left = jsonConfiguration.layout.padding.left;
                    }
                }

                // Scrollbar config
                if ( Utilities.exists( jsonConfiguration.layout.scrollbars ) ) {
                    this.layoutInformation.scrollbars = new UIPanelScrollbarInfo();
                    this.layoutInformation.scrollbars.configureFromJson( jsonConfiguration.layout.scrollbars );
                }
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( UIPanelConfig, UIPanel, "uiPanel" ) );
}