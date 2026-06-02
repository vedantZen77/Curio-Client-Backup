module Zen {

    /**
     * Represents the configuration of a glow filter.
     */
    export class GlowFilterComponentConfig extends BaseComponentConfig {

        /**
         * (Optional) The distance of the glow. Make it 2 times more for resolution=2. It cant be changed after filter creation
         */
        public distance: number = 10;

        /**
         * (Optional) The strength of the glow outward from the edge of the sprite
         */
        public outerStrength: number = 4;

        /**
         * (Optional) The strength of the glow inward from the edge of the sprite.
         */
        public innerStrength: number = 0;

        /**
         * (Optional) The color of the glow.
         */
        public color: number = 0xffffff;

        /**
         * (Optional) A number between 0 and 1 that describes the quality of the glow.
         */
        public quality: number = 0.1;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.distance ) ) {
                this.distance = jsonConfiguration.distance;
            }

            if ( Utilities.exists( jsonConfiguration.outerStrength ) ) {
                this.outerStrength = jsonConfiguration.outerStrength;
            }

            if ( Utilities.exists( jsonConfiguration.innerStrength ) ) {
                this.innerStrength = jsonConfiguration.innerStrength;
            }

            if ( Utilities.exists( jsonConfiguration.color ) ) {
                this.color = jsonConfiguration.color;
            }

            if ( Utilities.exists( jsonConfiguration.quality ) ) {
                this.quality = jsonConfiguration.quality;
            }
        }

    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( GlowFilterComponentConfig, GlowFilterComponent, "glowFilter" ) );
}