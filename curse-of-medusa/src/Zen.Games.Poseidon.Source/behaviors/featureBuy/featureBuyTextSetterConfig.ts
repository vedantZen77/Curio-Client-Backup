module Game {

    /**
     * Represents the configuration for an instance of the FeatureBuyTextSetter class.
     */
    export class FeatureBuyTextSetterConfig extends Zen.AwardTextSetterConfig {

        /**
         * Array of messages which to trigger update to Feature Buy text component
         */
        public messages: string[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveOptionalFields( jsonConfiguration, ["messages"] );
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( FeatureBuyTextSetterConfig, FeatureBuyTextSetter, "featureBuyTextSetter" ) );
}