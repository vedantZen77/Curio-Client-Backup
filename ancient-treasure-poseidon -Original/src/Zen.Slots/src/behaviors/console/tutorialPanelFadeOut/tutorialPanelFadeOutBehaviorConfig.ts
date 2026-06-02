module Zen.Console {

    /**
     * Represents the configuration for an instance of the TutorialPanelFadeOutBehaviorConfig class.
     */
    export class TutorialPanelFadeOutBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Array of activate messages
         */
        public activateMessages: string[] = [];

        /**
         * Array of deactivate messages
         */
        public deactivateMessages: string[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.activateMessages ) ) {
                for ( const message of jsonConfiguration.activateMessages ) {
                    this.activateMessages.push( message );
                }
            }

            if ( Utilities.exists( jsonConfiguration.deactivateMessages ) ) {
                for ( const message of jsonConfiguration.deactivateMessages ) {
                    this.deactivateMessages.push( message );
                }
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( TutorialPanelFadeOutBehaviorConfig, TutorialPanelFadeOutBehavior, "tutorialPanelFadeOut" ) );

}