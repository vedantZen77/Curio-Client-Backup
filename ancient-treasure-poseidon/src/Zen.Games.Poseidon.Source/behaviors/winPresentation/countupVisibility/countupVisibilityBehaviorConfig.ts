module Game {

    /**
     * Configuration object for the CountupVisibilityBehavior.
     */
    export class CountupVisibilityBehaviorConfig extends Zen.BaseBehaviorConfig {

        /** A collection of message codes which trigger the attached countup to be shown. */
        public showMessages: string[] = [];

        /** A collection of message codes which trigger the attached countup to be hidden. */
        public hideMessages: string[] = [];

        /** A collection of game states in which hide messages should be ignored. */
        public hideIgnoreStates: string[] = [];

        /**
         * If true, post messages using postPriority rather than post.
         */
        public priority: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.showMessages ) ) {
                this.showMessages = jsonConfiguration.showMessages.slice();
            }

            if ( Zen.Utilities.exists( jsonConfiguration.hideMessages ) ) {
                this.hideMessages = jsonConfiguration.hideMessages.slice();
            }

            if ( Zen.Utilities.exists( jsonConfiguration.hideIgnoreStates ) ) {
                this.hideIgnoreStates = jsonConfiguration.hideIgnoreStates.slice();
            }
        }

    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( CountupVisibilityBehaviorConfig,
        CountupVisibilityBehavior, "countupVisibility" ) );
}