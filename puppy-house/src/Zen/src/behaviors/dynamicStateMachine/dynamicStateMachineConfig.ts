/// <reference path="../baseBehaviorConfig.ts" />

module Zen {

    /**
     * Represents the configuration for a state machine message listener behavior.
     */
    export class DynamicStateMachineConfig extends Zen.BaseBehaviorConfig {

        /**
         * The name of the state group this should be part of, sending a message to it updates the current state
         */
        public stateGroupMessageCode: string;

        /**
         * A collection of the names of behaviors which should be triggered when the configured message is recieved.
         */
        public states: string[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.stateGroupMessageCode !== undefined ) {
                this.stateGroupMessageCode = jsonConfiguration.stateGroupMessageCode;
            } else {
                throw new Error( "dynamicStateMachineConfig requires property 'stateGroupMessageCode' to be defined." +
                    " All state machines with the same 'stateGroupMessageCode' update state together when a message is sent to given code." );
            }

            if ( jsonConfiguration.states !== undefined ) {

                this.states = jsonConfiguration.states as string[];
            } else {
                throw new Error( "dynamicStateMachineConfig requires property 'states' to be defined." +
                    " These are the names of state instances that the local listener will switch between." );
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( DynamicStateMachineConfig, DynamicStateMachine, "dynamicStateMachine" ) );
}