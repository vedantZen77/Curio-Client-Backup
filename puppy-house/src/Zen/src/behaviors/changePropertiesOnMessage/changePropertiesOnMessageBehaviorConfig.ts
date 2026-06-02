
/// <reference path="../baseBehaviorConfig.ts" />

module Zen {

    /**
     * Represents the configuration of a ChangePropertiesOnMessageBehavior, which includes the messages it's
     * subscribed to and the values to change its owner's properties to upon receiving those messages.
     */
    export class ChangePropertiesOnMessageBehaviorConfig extends BaseBehaviorConfig {

        /**
         * An array of states containing data about properties to set on the owner when certain messages are received.
         */
        public states: IChangePropertiesOnMessageEntry[];

        /**
         * Optional. The message(s) to listen to which should reset the owner's states.
         */
        public resetMessages: string[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Ensure the array of state objects is defined and populated in some way.
            if ( !jsonConfiguration.states || !Array.isArray( jsonConfiguration.states ) ) {
                throw new Error( "ChangePropertiesyOnMessageBehaviorConfig::populatedFromJson() -" +
                    " Requires a populated array of state objects." );
            }

            this.resetMessages = ArrayUtilities.wrapAsArray( jsonConfiguration.resetMessages );
            this.states = jsonConfiguration.states;

            // Ensure each state has either one of the properties fields set or getPropertiesFromParcel as truthy.
            for ( const state of this.states ) {
                if (
                    !Utilities.exists( state.properties ) &&
                    !Utilities.exists( state.propertiesOnConditionsFail ) &&
                    !state.getPropertiesFromParcel
                ) {
                    throw new Error( "ChangePropertiesyOnMessageBehavior " + this.name + " has a state with no "
                        + "properties provided and getPropertiesFromParcel false. You must either define properties "
                        + "or set getPropertiesFromParcel to true (or both)." );

                } else if (
                    state.isDefault &&
                    state.getPropertiesFromParcel &&
                    !Utilities.exists( state.properties ) &&
                    !Utilities.exists( state.propertiesOnConditionsFail )
                ) {
                    throw new Error( "ChangePropertiesOnMessageBehavior " + this.name + " has a state set as default "
                        + "with no properties provided and with getPropertiesFromParcel set to true. A default state "
                        + "isn't triggered by a message so it has no parcel to retrieve properties from." );

                }
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( ChangePropertiesOnMessageBehaviorConfig,
        ChangePropertiesOnMessageBehavior,
        "changePropertiesOnMessage" ) );
}