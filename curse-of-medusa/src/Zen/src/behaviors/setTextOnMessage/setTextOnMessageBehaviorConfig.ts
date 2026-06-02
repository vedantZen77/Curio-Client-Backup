module Zen {

    /**
     * Represents the configuration for an instance of the SetTextOnMessageBehavior class. This behavior will set 
     * the text of the object it is attached to the value of a string version of the parcel of the message
     * that triggered the behavior.
     */
    export class SetTextOnMessageBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * The mappings of message codes that will cause this to set the text object it is attached
         * to be the string value of the parcel sent in the message. 
         */
        public messages: string[] = [];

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
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( SetTextOnMessageBehaviorConfig, SetTextOnMessageBehavior, "setTextOnMessage" ) );
}