module Zen {

    /**
     * Represents the configuration for an instance of the VisibilityOnMessageBehavior class.
     */
    export class VisibilityOnMessageBehaviorConfig extends BaseBehaviorConfig {

        /**
         * The mappings of message codes to animation sets to play when that message is received. 
         */
        public messages: string[] = [];

        /**
         * the visibility setting that the object this behavior is attached should be set to when any of the 
         * messages are posted.
         * Default: true
         */
        public visibility: boolean = true;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.messages ) ) {
                if ( jsonConfiguration.messages.length > 0 ) {
                    let count: number = jsonConfiguration.messages.length;
                    for ( let i = 0; i < count; i++ ) {
                        this.messages.push( jsonConfiguration.messages[i] );
                    }
                }
            }

            if ( Utilities.exists( jsonConfiguration.visibility ) ) {
                this.visibility = Boolean( jsonConfiguration.visibility );
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( VisibilityOnMessageBehaviorConfig, VisibilityOnMessageBehavior, "visibilityOnMessage" ) );
}