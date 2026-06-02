module Zen.Console {

    /**
     * Represents the configuration for an instance of the FitToParentBehavior class.
     */
    export class FitToParentBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * If true, will fit to parent's width. Default: true
         */
        public fitToParentWidth: boolean = true;

        /**
         * If true, will fit to parent's height. Default: true
         */
        public fitToParentHeight: boolean = true;

        /**
         * If true, will also center within parent horizontally. Default: false
         */
        public centerToParentHorizontally: boolean = false;

        /**
         * If true, will also center within parent vertically. Default: false
         */
        public centerToParentVertically: boolean = false;

        /**
         * If true, size will be adjusted to fit to the bottom of their parent, accounting for
         * this owning object's vertical position.
         */
        public growToParentBottom: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            if ( Utilities.exists( jsonConfiguration.fitToParentWidth ) ) {
                this.fitToParentWidth = Boolean( jsonConfiguration.fitToParentWidth );
            }
            if ( Utilities.exists( jsonConfiguration.fitToParentHeight ) ) {
                this.fitToParentHeight = Boolean( jsonConfiguration.fitToParentHeight );
            }

            this.fitToParentWidth = Boolean( jsonConfiguration.fitToParentWidth );
            this.fitToParentHeight = Boolean( jsonConfiguration.fitToParentHeight );
            this.centerToParentHorizontally = Boolean( jsonConfiguration.centerToParentHorizontally );
            this.centerToParentVertically = Boolean( jsonConfiguration.centerToParentVertically );
            this.growToParentBottom = Boolean( jsonConfiguration.growToParentBottom );
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( FitToParentBehaviorConfig, FitToParentBehavior, "fitToParent" ) );
}