module Zen.Console {

    /**
     * Represents the configuration for an instance of the ButtonFadeInOutBehavior class.
     */
    export class ButtonFadeInOutBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Milliseconds to hold the button at a completely faded in state.
         */
        public visibleDuration: number = 2;

        /**
         * Milliseconds to hold the button at a completely faded out state.
         */
        public hiddenDuration: number = 2;

        /**
         * Milliseconds to fade from hidden to visible.
         */
        public fadeInDuration: number = 0.2;

        /**
         * Milliseconds to fade from visible to hidden.
         */
        public fadeOutDuration: number = 0.2;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.visibleDuration ) ) {
                this.visibleDuration = jsonConfiguration.visibleDuration;
            }

            if ( Utilities.exists( jsonConfiguration.hiddenDuration ) ) {
                this.hiddenDuration = jsonConfiguration.hiddenDuration;
            }

            if ( Utilities.exists( jsonConfiguration.fadeInDuration ) ) {
                this.fadeInDuration = jsonConfiguration.fadeInDuration;
            }

            if ( Utilities.exists( jsonConfiguration.fadeOutDuration ) ) {
                this.fadeOutDuration = jsonConfiguration.fadeOutDuration;
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( ButtonFadeInOutBehaviorConfig, ButtonFadeInOutBehavior, "buttonFadeInOut" ) );
}