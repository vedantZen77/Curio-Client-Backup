module Zen {

    /**
     * Definition of a complex time for individual events along a timeline.
     */
    export interface ITimelineEvent {

        /**
         * Delay, in seconds, from the start of the time line at which this event should occur.
         */
        time: number;

        /**
         * (Optional) The messages to post when the event occurs.  When omitted the timeline event acts strictly as a delay; this can be useful for
         * padding out the end of the timeline before repeating.
         */
        messages?: Zen.MessagePackage[];

        /**
         * (Optional) The messages to post when the event occurs, but the condition failed evaluation
         */
        messagesOnConditionsFail?: Zen.MessagePackage[];

        /**
         * (Optional) The conditions which must be met for the event's messages to be sent.
         */
        conditions?: Zen.IConditional;
    }

    /**
     * Represents the configuration for an instance of the WheelSpinAttractBehavior class.
     */
    export class MessageTimelineBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Messages to listen for to start the defined timeline.
         */
        public startMessages: string[];

        /**
         * Conditions that must be met at the time of a start message in order to start the timeline.
         */
        public startConditions: Zen.IConditional;

        /**
         * Messages to listen for to stop an in-progress timeline.
         */
        public stopMessages: string[];

        /**
         * Conditions that much be met at the time of a stop message in order to actually stop the timeline.
         */
        public stopConditions: Zen.IConditional;

        /**
         * Whether a start message received while the timeline is in-progress will cause the timeline to restart.
         */
        public restartOnStartMessage: boolean = false;

        /**
         * Number of times to repeat the define timeline once triggered.  Use `0` to loop indefinitely.
         */
        public maximumLoops: number = 0;

        /**
         * Sequence of events to occur throughout the timeline.
         */
        public timeline: ITimelineEvent[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.startMessages ) ) {
                this.startMessages = jsonConfiguration.startMessages;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.startConditions ) ) {
                this.startConditions = jsonConfiguration.startConditions;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.stopMessages ) ) {
                this.stopMessages = jsonConfiguration.stopMessages;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.stopConditions ) ) {
                this.stopConditions = jsonConfiguration.stopConditions;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.restartOnStartMessage ) ) {
                this.restartOnStartMessage = jsonConfiguration.restartOnStartMessage;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.maximumLoops ) ) {
                this.maximumLoops = parseInt( jsonConfiguration.maximumLoops, 10 );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.timeline ) ) {
                for ( let event of jsonConfiguration.timeline ) {
                    if ( Zen.Utilities.exists( event.time ) ) {

                        // Populate the timeline with parsed events
                        this.timeline.push( {
                            messages: MessagePackage.fromJsonArray( event.messages, this.defaultPostType ),
                            messagesOnConditionsFail: MessagePackage.fromJsonArray( event.messagesOnConditionsFail, this.defaultPostType ),
                            time: parseFloat( event.time ),
                            // If conditions are not specified, this will create an empty condition that always returns true
                            conditions: new Zen.Conditional( event.conditions )
                        } );
                    } else {
                        throw new Error( "MessageTimelineBehaviorConfig requires that each 'timeline' entry defines a 'time'." );
                    }
                }
                this.sortTimeline();
            } else {
                throw new Error( "MessageTimelineBehaviorConfig requires 'timeline' configuration." );
            }
        }

        private sortTimeline(): void {
            this.timeline.sort( ( a: ITimelineEvent, b: ITimelineEvent ) => {
                return a.time - b.time;
            } );
        }
    }

    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( MessageTimelineBehaviorConfig, MessageTimelineBehavior, "messageTimeline" ) );
}