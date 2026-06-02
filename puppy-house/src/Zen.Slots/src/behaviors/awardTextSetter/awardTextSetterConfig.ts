module Zen {

    /**
     * Represents the configuration for an instance of the AwardTextSetter class.
     */
    export class AwardTextSetterConfig extends BaseBehaviorConfig {

        /**
         * The number to multiply the bet by to determine the award value.
         */
        public multiplier: DynamicConfigValue<number>;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.multiplier ) ) {
                this.multiplier = new DynamicConfigValue<number>( jsonConfiguration.multiplier );
            } else {
                throw new Error( "AwardTextSetterConfig : 'multiplier' is required" );
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( AwardTextSetterConfig, AwardTextSetter, "awardTextSetter" ) );
}