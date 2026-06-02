module Zen {

    /**
     * Represents the configuration of a blur filter.
     */
    export class BlurFilterComponentConfig extends BaseComponentConfig {

        /**
         * (Optional) Sets the strength of both the blurX and blurY properties simultaneously
         */
        public blur: number = 8;

        /**
         * (Optional) The quality of the blurX & blurY filter.
         */
        public quality: number = 4;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.blur ) ) {
                this.blur = jsonConfiguration.blur;
            }

            if ( Utilities.exists( jsonConfiguration.quality ) ) {
                this.quality = jsonConfiguration.quality;
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( BlurFilterComponentConfig, BlurFilterComponent, "blurFilter" ) );
}