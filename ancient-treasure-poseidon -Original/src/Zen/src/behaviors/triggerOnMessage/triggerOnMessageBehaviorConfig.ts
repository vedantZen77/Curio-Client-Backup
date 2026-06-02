module Zen {

    /**
     * Represents the configuration for an instance of the TriggerOnMessageBehaviorConfig class. 
     */
    export abstract class TriggerOnMessageBehaviorConfig extends BaseBehaviorConfig {

        /**
         * The mappings of message codes to animation sets to play when that message is received. 
         */
        public messages: string[] = [];

        /**
         * The isActive setting that the object this behavior is attached should be set to when any of the 
         * configured trigger messages are received.
         * Default: true
         */
        public activate: boolean = true;

        /**
         * The isEnabled setting that the object this behavior is attached should be set to when any of the 
         * configured trigger messages are received.
         * Default: true
         */
        public enabled: boolean = true;

        /**
         * Optional. The conditions which should be evaluated before triggering when any of the configured
         * trigger messages are received.
         */
        public triggerConditions: IConditional;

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

            if ( Utilities.exists( jsonConfiguration.activate ) ) {
                this.activate = Boolean( jsonConfiguration.activate );
            }

            if ( Utilities.exists( jsonConfiguration.enabled ) ) {
                this.enabled = Boolean( jsonConfiguration.enabled );
            }

            if ( Utilities.exists( jsonConfiguration.triggerConditions ) ) {
                this.triggerConditions = jsonConfiguration.triggerConditions;
            }
        }
    }
}