/// <reference path="basePositioningBehaviorConfig.ts" />

module Zen.Console {

    /**
     * Represents the configuration for an instance of the FitConsoleToScreenBehavior class.
     */
    export class FitConsoleToScreenBehaviorConfig extends BasePositioningBehaviorConfig {

        /**
         * Array of children names that should also be fit and invalidated.
         */
        public consoleChildren: string[] = [];

        /**
         * Array of content children that should also be fit and invalidated.
         */
        public contentChildren: Dictionary<IFitConsoleContentChildSettings> = {};

        /**
         * Name of the game object containing the UI content.
         */
        public contentName: string;

        /**
         * Name of the game object containing the console.
         */
        public consoleName: string;

        /**
         * Name of the game object containing the free games console content.
         */
        public consoleFreeGamesName: string;

        /**
         * Name of the game object containing the bottom bar console content.
         */
        public consoleBottomBarName: string;

        /**
         * Name of the game object containing the intro screen console content.
         */
        public consoleIntroScreenName: string;

        /**
         * Name of the game object containing the console menu.
         */
        public menuName: string;

        /**
         * The configured height of the console menu.
         */
        public menuHeight: number;

        /**
         * The configured height of the console menu for portrait orientation.
         */
        public menuHeightPortrait: number;

        /**
         * The height of the bottom console bar in portrait mode. Default: 90
         * iOS offset is added on to this from VClient.ts IOS_BOTTOM_SPACING
         */
        public bottomBarHeightPortrait: number = 90;

        /**
         * The height of the bottom console bar in landscape mode. Default: 66
         * iOS offset is added on to this from VClient.ts IOS_BOTTOM_SPACING
         */
        public bottomBarHeightLandscape: number = 66;

        /**
         * Amount the menu should expand above and below to work around visible gaps on some mobile devices.
         */
        public gapExtrusion: number = 0.5;

        /**
         * Name of the bottom letterbox.
         */
        public consoleBarBackgroundName: string = "Mobile_Letterbox_Bottom";

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.consoleChildren ) ) {
                this.consoleChildren = jsonConfiguration.consoleChildren;
            }

            if ( Utilities.exists( jsonConfiguration.contentChildren ) ) {
                this.contentChildren = jsonConfiguration.contentChildren;
            }

            if ( Utilities.exists( jsonConfiguration.contentName ) ) {
                this.contentName = jsonConfiguration.contentName;
            } else {
                throw new Error( "Field `contentName` must be set in FitToScreenBehaviorConfig." );
            }

            if ( Utilities.exists( jsonConfiguration.consoleName ) ) {
                this.consoleName = jsonConfiguration.consoleName;
            } else {
                throw new Error( "Field `consoleName` must be set in FitToScreenBehaviorConfig." );
            }

            if ( Utilities.exists( jsonConfiguration.consoleFreeGamesName ) ) {
                this.consoleFreeGamesName = jsonConfiguration.consoleFreeGamesName;
            } else {
                throw new Error( "Field `consoleFreeGamesName` must be set in FitToScreenBehaviorConfig." );
            }

            if ( Utilities.exists( jsonConfiguration.consoleBottomBarName ) ) {
                this.consoleBottomBarName = jsonConfiguration.consoleBottomBarName;
            } else {
                throw new Error( "Field `consoleBottomBarName` must be set in FitToScreenBehaviorConfig." );
            }

            if ( Utilities.exists( jsonConfiguration.consoleIntroScreenName ) ) {
                this.consoleIntroScreenName = jsonConfiguration.consoleIntroScreenName;
            }

            if ( Utilities.exists( jsonConfiguration.menuName ) ) {
                this.menuName = jsonConfiguration.menuName;
            } else {
                throw new Error( "Field `menuName` must be set in FitToScreenBehaviorConfig." );
            }

            if ( Utilities.exists( jsonConfiguration.menuHeight ) ) {
                this.menuHeight = jsonConfiguration.menuHeight;
            } else {
                throw new Error( "Field `menuHeight` must be set in FitToScreenBehaviorConfig." );
            }

            if ( Utilities.exists( jsonConfiguration.menuHeightPortrait ) ) {
                this.menuHeightPortrait = jsonConfiguration.menuHeightPortrait;
            } else {
                throw new Error( "Field `menuHeightPortrait` must be set in FitToScreenBehaviorConfig." );
            }

            if ( Utilities.exists( jsonConfiguration.bottomBarHeightPortrait ) ) {
                this.bottomBarHeightPortrait = jsonConfiguration.bottomBarHeightPortrait;
            }

            if ( Utilities.exists( jsonConfiguration.bottomBarHeightLandscape ) ) {
                this.bottomBarHeightLandscape = jsonConfiguration.bottomBarHeightLandscape;
            }

            if ( Utilities.exists( jsonConfiguration.gapExtrusion ) ) {
                this.gapExtrusion = jsonConfiguration.gapExtrusion;
            }

            if ( Utilities.exists( jsonConfiguration.consoleBarBackgroundName ) ) {
                this.consoleBarBackgroundName = jsonConfiguration.consoleBarBackgroundName;
            }
        }
    }
}