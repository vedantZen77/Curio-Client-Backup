/// <reference path="baseConsoleMenuConfig.ts" />

module Zen.Console {

    /**
     * Represents the configuration for an instance of the DesktopConsoleMenu game object class.
     */
    export class DesktopConsoleMenuConfig extends BaseConsoleMenuConfig {

        /**
         * Timeout (in milliseconds) before the tooltip hides.
         */
        public tooltipHideTimeout: number = 0;

        /**
         * Vertical offset of tooltip.
         */
        public tooltipOffsetY: number = 0;

        /**
         * Thickness of tooltip border.
         */
        public tooltipBorderThickness: number = 0;

        /**
         * The name of the tooltip game object.
         */
        public tooltipName: string;

        /**
         * The name of the tooltip game object.
         */
        public tooltipLabelName: string;

        /**
         * The minimum number of items that exist in the expanded state in order for the chevron
         * to be shown. If the number of items does not exceed this number, the chevron will never
         * be shown, and the menu will always appear in an expanded state.
         */
        public extraCountNeededForChevron: number = 2;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Tooltip hide timeout
            this.tooltipHideTimeout = Number( jsonConfiguration.tooltipHideTimeout );

            // Tooltip vertical offset
            this.tooltipOffsetY = Number( jsonConfiguration.tooltipOffsetY );

            // Tooltip border thickness
            this.tooltipBorderThickness = Number( jsonConfiguration.tooltipBorderThickness );

            // Tooltip name
            if ( Utilities.exists( jsonConfiguration.tooltipName ) ) {
                this.tooltipName = jsonConfiguration.tooltipName;
            } else {
                throw new Error( "DesktopConsoleMenuConfig requires configured property `tooltipName` to be set." );
            }

            // Tooltip label name
            if ( Utilities.exists( jsonConfiguration.tooltipLabelName ) ) {
                this.tooltipLabelName = jsonConfiguration.tooltipLabelName;
            } else {
                throw new Error( "DesktopConsoleMenuConfig requires configured property `tooltipLabelName` to be set." );
            }

            // Extra count needed for chevron
            if ( Utilities.exists( jsonConfiguration.extraCountNeededForChevron ) ) {
                this.extraCountNeededForChevron = jsonConfiguration.extraCountNeededForChevron;
            } else {
                throw new Error( "DesktopConsoleMenuConfig requires configured property `extraCountNeededForChevron` to be set." );
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( DesktopConsoleMenuConfig, DesktopConsoleMenu, "desktopConsoleMenu" ) );
}