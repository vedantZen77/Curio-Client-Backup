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
    export abstract class BasePositioningBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * The scaling factor that will be used when scaling up the console bar in portrait mode (phone).
         * Default: 1.15
         */
        public scaleFactorPhone: number = 1.15;

        /**
         * The scaling factor that will be used when scaling the console bar up in portrait mode (tablet).
         * Default: 1.0
         */
        public scaleFactorTablet: number = 1.0;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.scaleFactorPhone ) ) {
                this.scaleFactorPhone = Number( jsonConfiguration.scaleFactorPhone );
            }
            
            if ( Utilities.exists( jsonConfiguration.scaleFactorTablet ) ) {
                this.scaleFactorTablet = Number( jsonConfiguration.scaleFactorTablet );
            }
        }
    }
}