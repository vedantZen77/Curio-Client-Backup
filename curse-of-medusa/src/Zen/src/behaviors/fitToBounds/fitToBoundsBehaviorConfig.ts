module Zen {

    /**
     * Represents the configuration for an instance of the FitToBoundsBehavior class.
     * Define max bounds and the object will scale to fill them on message or orientation change
     */
    export class FitToBoundsBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * How wide the object can be
         */
        public boundingAreaWidth: number;

        /**
         * How tall the object can be
         */
        public boundingAreaHeight: number;

        /**
         * When true, scale down to fit
         * Defaults to true
         */
        public scaleDownToFit: boolean = true;

        /**
         * When true, scale up to fit
         * Defaults to true
         */
        public scaleUpToFit: boolean = true;

        /**
         * Should the same aspect ratio be kept when filling the bounding space
         * Defaults to true
         */
        public maintainAspectRatio: boolean = true;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            if ( Utilities.exists( jsonConfiguration.boundingAreaWidth ) ) {
                this.boundingAreaWidth = jsonConfiguration.boundingAreaWidth;
            }
            if ( Utilities.exists( jsonConfiguration.boundingAreaHeight ) ) {
                this.boundingAreaHeight = jsonConfiguration.boundingAreaHeight;
            }
            if ( Utilities.exists( jsonConfiguration.maintainAspectRatio ) ) {
                this.maintainAspectRatio = Boolean( jsonConfiguration.maintainAspectRatio );
            }
            if ( Utilities.exists( jsonConfiguration.scaleDownToFit ) ) {
                this.scaleDownToFit = Boolean( jsonConfiguration.scaleDownToFit );
            }
            if ( Utilities.exists( jsonConfiguration.scaleUpToFit ) ) {
                this.scaleUpToFit = Boolean( jsonConfiguration.scaleUpToFit );
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( FitToBoundsBehaviorConfig, FitToBoundsBehavior, "fitToBounds" ) );
}