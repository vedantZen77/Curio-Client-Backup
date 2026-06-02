module Zen {

    /**
     * Represents the configuration for an instance of the EnvironmentalControllerBehavior class. This behavior
     * handles assigning fixed timings for recurring event messages to be posted which can be subscribed to
     * by environmental effect animations, behaviors and sound triggers.
     * Configure the recurring time in seconds for a message to be posted, the message(s) that should be posted when
     * the time has passed and a chance from 0.0 to 1.0 for the message to be posted when the time comes.
     * All messages defined will be posted when the timer exceeds the value in duration.
     */
    export class EnvironmentalControllerBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * The additional delay to apply only on the first iteration of the timer.
         */
        public initialDelay: number;

        /**
         * The amount of time in seconds that should pass before the messages are posted.
         * This will be ignored if minDuration and maxDuration are set.
         */
        public duration: number;

        /**
         * The minimum amount of time in seconds that should pass before the messages are posted.
         * If this is set, maxDuration must also be set, and they will override the basic duration setting.
         */
        public minDuration: number;

        /**
         * The maximum amount of time in seconds that should pass before the messages are posted.
         * If this is set, minDuration must also be set, and they will override the basic duration setting.
         */
        public maxDuration: number;

        /**
         * The messages to post when a timer iteration completes.
         * Default: []
         */
        public onTimerEndMessages: Zen.IMessagePackage[] = [];

        /**
         * The conditions under which the above messages should actually be posted & the increment could should increase.
         */
        public timerEndConditions: Zen.IConditional;

        /**
         * The messages which should start the timer.
         */
        public startMessages: string[] = [];

        /**
         * The conditions under which the startMessages should take effect and actually activate the behavior.
         */
        public startConditions: Zen.IConditional;

        /**
         * The messages which should stop the timer, effectively pausing it.
         */
        public stopMessages: string[] = [];

        /**
         * The message codes to listen for to reset the current elapsed time to zero, effectively restarting the current sequence.
         * Default: []
         */
        public timerResetMessages: string[] = [];

        /**
         * The messages codes to listen for to hard reset the behavior, resetting both the elapsed time and iterations completed to 0.
         * Default: []
         */
        public fullResetMessages: string[] = [];

        /**
         * The chance from 0 to 1 that messages will be posted when the duration is up.
         * a 0 means no chance, and a 1 means 100% chance.
         * Default: 1.0
         */
        public chanceToPost: number = 1.0;

        /**
         * Conditional to see if we want to the controller to loop
         * Default: true
         */
        public loop: boolean = true;

        /**
         * (Optional) Attempts to post the messages when a startMessage is received.  It will still honor
         * the chanceToPost randomization factor as well as the timerEndConditions, so a post is not guaranteed.
         * Defaults to false
         */
        public attemptToPostOnStartMessage: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.initialDelay = Zen.Utilities.valueOrDefault( jsonConfiguration.initialDelay, 0 );
            this.timerResetMessages = ArrayUtilities.wrapAsArray( jsonConfiguration.timerResetMessages );
            this.onTimerEndMessages = ArrayUtilities.wrapAsArray( jsonConfiguration.onTimerEndMessages );
            this.timerEndConditions = jsonConfiguration.timerEndConditions;

            this.startMessages = ArrayUtilities.wrapAsArray( jsonConfiguration.startMessages );
            this.startConditions = jsonConfiguration.startConditions;

            this.fullResetMessages = ArrayUtilities.wrapAsArray( jsonConfiguration.fullResetMessages );
            this.stopMessages = ArrayUtilities.wrapAsArray( jsonConfiguration.stopMessages );

            // Get the basic duration and chance to post but validate that both are valid values.
            if ( Utilities.exists( jsonConfiguration.duration ) ) {
                if ( isNaN( jsonConfiguration.duration ) || Number( jsonConfiguration.duration ) < 0 ) {
                    throw new Error( "EnvironmentControllerBehaviorConfig: duration must be a valid number which is at least 0." );
                }
                this.duration = Number( jsonConfiguration.duration );
            }

            if ( Utilities.exists( jsonConfiguration.chanceToPost ) ) {
                if ( isNaN( jsonConfiguration.chanceToPost ) || Number( jsonConfiguration.chanceToPost ) <= 0 ) {
                    throw new Error( "EnvironmentControllerBehaviorConfig: duration must be a valid number greater than 0" );
                }
                this.chanceToPost = Number( jsonConfiguration.chanceToPost );
            }

            if ( Utilities.exists( jsonConfiguration.loop ) ) {
                this.loop = jsonConfiguration.loop;
            }

            if ( Utilities.exists( jsonConfiguration.attemptToPostOnStartMessage ) ) {
                this.attemptToPostOnStartMessage = Boolean( jsonConfiguration.attemptToPostOnStartMessage );
            }

            // Gets the min and max durations from the config but only if both are defined.
            const minDurationExists = Utilities.exists( jsonConfiguration.minDuration );
            const maxDurationExists = Utilities.exists( jsonConfiguration.maxDuration );

            if ( minDurationExists && maxDurationExists ) {
                this.minDuration = jsonConfiguration.minDuration;
                this.maxDuration = jsonConfiguration.maxDuration;
            } else if ( minDurationExists || maxDurationExists ) {
                throw new Error( "EnvironmentalControllerBehavior " + jsonConfiguration.name + " had minDuration or maxDuration configured " +
                    "but was missing the other. Both of these values must be defined for a duration range to work." );
            } else if ( !Utilities.exists( jsonConfiguration.duration ) ) {
                throw new Error( "EnvironmentalControllerBehaviorConfig: either duration or both minDuration and maxDuration must be configured " +
                    "for behavior " + jsonConfiguration.name );
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( EnvironmentalControllerBehaviorConfig, EnvironmentalControllerBehavior, "environmentalController" ) );
}