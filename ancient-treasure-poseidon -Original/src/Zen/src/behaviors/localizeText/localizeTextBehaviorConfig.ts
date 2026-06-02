/// <reference path="../baseBehaviorConfig.ts" />

module Zen {

    /**
     * Represents the configuration for an localize text event behavior.
     */
    export class LocalizeTextBehaviorConfig extends BaseBehaviorConfig {

        /**
         * Optional: A list of string property names to run localize on
         */
        public stringPropertyNames: string[] = [];

        /**
         * Indicates if localization should be done immediately during initialization. Default: true
         */
        public immediate: boolean = true;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.stringPropertyNames !== undefined ) {
                for ( let propName of jsonConfiguration.stringPropertyNames ) {
                    this.stringPropertyNames.push( String( propName ) );
                }
            } else {
                this.stringPropertyNames.push( "text" );
            }

            if ( jsonConfiguration.immediate !== undefined ) {
                this.immediate = Boolean( jsonConfiguration.immediate );
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( LocalizeTextBehaviorConfig, LocalizeTextBehavior, "localizeText" ) );
}