/// <reference path="basePositioningBehaviorConfig.ts" />

module Zen {

    /**
     * Represents the configuration for an xpandexCompatibilityBehaviorConfig.
     * Add this behavior to a root object of a level that holds all other objects
     * as children and set the renderer configs to "xPandex": "true" to implement 
     * expandex functionality.
     * Defaults to use game config size
     * To use custom size add parameter:
     * "gameArea": {
     *   "width": <number>,
     *   "height": <number>
     * }
     */
    export class XpandexCompatibilityBehaviorConfig extends BasePositioningBehaviorConfig {

        /**
         * The height of the bottom bar in portrait mode to avoid. Default: 90
         * Must match console or the console bar will bite into the game space on some mobile devices
         */
        public bottomBarHeightPortrait: number = 90;

        /**
         * The height of the bottom bar in portrait mode. Default: 66
         * Must match console or the console bar will bite into the game space on some mobile devices
         */
        public bottomBarHeightLandscape: number = 66;

        /**
         * When true,  the content of this xpandex expects to use width*height as a target ratio to fill the screen always
         * When false, the xpandex will use height*width when in portrait and width*height for desktop/landscape
         * 
         * Used by console dialogs, such as free games
         */
        public alwaysFitLandscape: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.bottomBarHeightPortrait ) ) {
                this.bottomBarHeightPortrait = Number( jsonConfiguration.bottomBarHeightPortrait );
            }
            if ( Utilities.exists( jsonConfiguration.bottomBarHeightLandscape ) ) {
                this.bottomBarHeightLandscape = Number( jsonConfiguration.bottomBarHeightLandscape );
            }

            if ( Utilities.exists( jsonConfiguration.alwaysFitLandscape ) ) {
                this.alwaysFitLandscape = Boolean( jsonConfiguration.alwaysFitLandscape );
            }
        }
    }
}