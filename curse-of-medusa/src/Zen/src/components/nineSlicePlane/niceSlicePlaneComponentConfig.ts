/// <reference path="../sprite/spriteComponentConfig.ts" />

module Zen {

    /**
     * Represents the configuration for a NineSlicePlane component.
     */
    export class NineSlicePlaneComponentConfig extends SpriteComponentConfig {

        // TODO: Discuss if we should extend from SpriteComponentConfig or not.
        // Technically, a NineSlicePlane is *not* a sprite, however the config shares
        // identical fields.

        /**
         * Size of the left vertical bar (A)
         */
        public left: number;

        /**
         * Size of the top horizontal bar (C)
         */
        public top: number;

        /**
         * Size of the right vertical bar (B)
         */
        public right: number;

        /**
         * Size of the bottom horizontal bar (D)
         */
        public bottom: number;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.top ) ) {
                this.top = jsonConfiguration.top;
            }

            if ( Utilities.exists( jsonConfiguration.right ) ) {
                this.right = jsonConfiguration.right;
            }

            if ( Utilities.exists( jsonConfiguration.bottom ) ) {
                this.bottom = jsonConfiguration.bottom;
            }

            if ( Utilities.exists( jsonConfiguration.left ) ) {
                this.left = jsonConfiguration.left;
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( NineSlicePlaneComponentConfig, NineSlicePlaneComponent, "nineSlicePlane" ) );
}