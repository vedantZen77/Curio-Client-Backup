module Zen.Console {

    /**
     * Represents the configuration for an instance of the FitToScreenBehavior class.
     */
    export class FitToScreenBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * Whether or not this control should fit by scaling instead of setting its size.
         */
        public useScale: boolean = false;

        /**
         * Whether or not this control should center on the screen vertically.
         */
        public centerVertically: boolean = false;

        /**
         * Whether or not this control should center on the screen horizontally.
         */
        public centerHorizontally: boolean = false;

        /**
         * An array of orientations under which the fitting should occur. In other orientations, scale is reset.
         */
        public fitOrientations: string[] = [
            "landscape",
            "portrait",
        ];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.useScale ) ) {
                this.useScale = jsonConfiguration.useScale;
            }

            if ( Utilities.exists( jsonConfiguration.centerVertically ) ) {
                this.centerVertically = jsonConfiguration.centerVertically;
            }

            if ( Utilities.exists( jsonConfiguration.centerHorizontally ) ) {
                this.centerHorizontally = jsonConfiguration.centerHorizontally;
            }

            if ( Utilities.exists( jsonConfiguration.fitOrientations ) ) {
                this.fitOrientations = jsonConfiguration.fitOrientations;
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( FitToScreenBehaviorConfig, FitToScreenBehavior, "fitToScreen" ) );
}