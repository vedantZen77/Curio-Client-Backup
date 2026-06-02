/// <reference path="../baseBehaviorConfig.ts" />

module Zen {

    /**
     * Represents the configuration for an input event behavior.
     */
    export class InputEventBehaviorConfig extends BaseBehaviorConfig {

        /**
         * The types of events this behavior looks for.
         */
        public eventTypes: string[] = [];

        /**
         * A collection of the names of behaviors which should be triggered when one of the eventTypes occurs.
         */
        public triggeredBehaviors: string[] = [];

        /**
         * User-defined data to be passed along to triggered behaviors.
         */
        public userData: any;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.eventTypes !== undefined ) {
                this.eventTypes = jsonConfiguration.eventTypes as string[];
            } else {
                throw new Error( "InputEventBehaviorConfig requires property 'eventTypes' to be defined." );
            }

            if ( jsonConfiguration.triggeredBehaviors !== undefined ) {
                this.triggeredBehaviors = jsonConfiguration.triggeredBehaviors as string[];
            } else {
                throw new Error( "InputEventBehaviorConfig requires property 'triggeredBehaviors' to be defined." );
            }

            this.userData = jsonConfiguration.userData;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( InputEventBehaviorConfig, InputEventBehavior, "inputEvent" ) );
}
