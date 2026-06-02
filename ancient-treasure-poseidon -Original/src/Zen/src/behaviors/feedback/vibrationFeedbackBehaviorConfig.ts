/// <reference path="vibrationFeedbackBehavior.ts" />
/// <reference path="vibrationFeedbackLoopConfigItem.ts" />
/// <reference path="vibrationFeedbackConfigItem.ts" />

module Zen {

    /**
     * Represents the configuration for vibration feedback
     */
    export class VibrationFeedbackBehaviorConfig extends BaseBehaviorConfig {

        /**
         * An associative array of config items that describe triggers for vibration feedback.
         * The keys are the start trigger message.
         * NOTE: Objects in the arrays are shared with the itemsByStopTrigger collection.
         */
        public itemsByStartTrigger: VibrationFeedbackConfigItem[];

        /**
         * An associative array of config items that describe triggers for vibration feedback.
         * The keys are the stop trigger message.
         * NOTE: Objects in the arrays are shared with the itemsByStartTrigger collection.
         */
        public itemsByStopTrigger: VibrationFeedbackConfigItem[][];

        /**
         * Optional message codes that will stop all vibration events when sent.
         */
        public stopAllMessages?: string[];

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.itemsByStartTrigger = [];
            this.itemsByStopTrigger = [];

            if ( Utilities.exists( jsonConfiguration.items ) ) {
                for ( const currentItem of jsonConfiguration.items ) {
                    let configItem = currentItem as VibrationFeedbackConfigItem;

                    if ( configItem ) {
                        // set up based off start message
                        if ( configItem.startMessage && configItem.startMessage !== "" ) {
                            // If this exists, warn about duplicate and over write.
                            if ( Utilities.exists( this.itemsByStartTrigger[configItem.startMessage] ) ) {
                                zenDiagnostics.warn( "VibrationFeedbackComponentConfig found duplicate start message configs. Only the last registered will be valid. Name is: " + this.name );
                            }
                            this.itemsByStartTrigger[configItem.startMessage] = configItem;
                        }

                        // now set up the items based off stop messages, if they exist.
                        if ( configItem.stopMessage && configItem.stopMessage !== "" ) {

                            // init inner array if needed
                            if ( !Utilities.exists( this.itemsByStopTrigger[configItem.stopMessage] ) ) {
                                this.itemsByStopTrigger[configItem.stopMessage] = [];
                            }

                            this.itemsByStopTrigger[configItem.stopMessage].push( configItem );
                        }
                    } else {
                        zenDiagnostics.error( "VibrationFeedbackComponentConfig could not process a VibrationFeedbackConfigItem entry." );
                    }
                }
            } else {
                zenDiagnostics.error( "Invalid VibrationFeedbackComponentConfig, an array of VibrationFeedbackConfigItem(s) is required." );
            }

            if ( jsonConfiguration.stopAllMessages ) {
                this.stopAllMessages = jsonConfiguration.stopAllMessages;
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( VibrationFeedbackBehaviorConfig, VibrationFeedbackBehavior, "vibrationFeedback" ) );
}