module Game {

    /**
     * Represents the configuration for an instance of the PlaySymbolLandAnimationBehavior class.
     */
    export class PlaySymbolLandAnimationBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * The mappings of message codes to animation sets to play when that message is received.
         */
        public landSymbolAnim: string;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.landSymbolAnim ) ) {
                this.landSymbolAnim = jsonConfiguration.landSymbolAnim;
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        PlaySymbolLandAnimationBehaviorConfig, PlaySymbolLandAnimationBehavior, "playLandAnimationsBehavior" ) );
}