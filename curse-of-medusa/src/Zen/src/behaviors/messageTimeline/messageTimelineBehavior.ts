module Zen {

    /**
     * A behavior to sequence a series of events separated by explicit amounts of time.  This sequencing can be made to loop and to begin
     * and end with specific messages, with optional conditionals.
     */
    export class MessageTimelineBehavior extends Zen.BaseBehavior {

        private _isRunning: boolean = false;
        private _loopCount: number = 0;
        private _timelineEventIndex: number = 0;
        private _elapsedTime: number = 0;
        private _nextEvent: ITimelineEvent = null;

        /**
         * Messages to listen for to start the defined timeline.  If none are defined then the timeline starts upon `preupdate`.
         */
        protected _startMessages: string[] = [];

        /**
         * Conditions that must be met at the time of a start message in order to start the timeline.
         */
        protected _startConditions: Zen.Conditional;

        /**
         * Messages to listen for to stop an in-progress timeline.  If none are defined then once started, the timeline won't end.
         */
        protected _stopMessages: string[] = [];

        /**
         * Conditions that much be met at the time of a stop message in order to actually stop the timeline.
         */
        protected _stopConditions: Zen.Conditional;

        /**
         * Sequence of events to occur throughout the timeline.
         */
        protected _timeline: ITimelineEvent[];

        /**
         * Whether a start message received while the timeline is in-progress will cause the timeline to restart.
         */
        public restartOnStartMessage: boolean;

        /**
         * Number of times to repeat the define timeline once triggered.  Use `0` to loop indefinitely.
         */
        public maximumLoops: number;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MessageTimelineBehaviorConfig ) {
            super( config );

            // Clone the source arrays to avoid any state mutation with a shared config
            this._startMessages = config.startMessages.slice();
            this._stopMessages = config.stopMessages.slice();
            this._timeline = config.timeline.slice();

            this.restartOnStartMessage = config.restartOnStartMessage;
            this.maximumLoops = config.maximumLoops;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            if ( Zen.Utilities.exists( this._startConditions ) ) {
                this._startConditions.destroy();
                this._startConditions = undefined;
            }

            if ( Zen.Utilities.exists( this._stopConditions ) ) {
                this._stopConditions.destroy();
                this._stopConditions = undefined;
            }

            if ( Zen.Utilities.exists( this._timeline ) ) {
                for ( let event of this._timeline ) {
                    if ( Zen.Utilities.exists( event.messages ) ) {
                        event.messages.length = 0;
                        event.messages = undefined;
                        event.conditions = undefined;
                    }
                }
                this._timeline.length = 0;
                this._timeline = undefined;
            }

            if ( Zen.Utilities.exists( this._startMessages ) ) {
                this._startMessages.length = 0;
                this._startMessages = undefined;
            }

            if ( Zen.Utilities.exists( this._stopMessages ) ) {
                this._stopMessages.length = 0;
                this._stopMessages = undefined;
            }
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            let config = this._config as MessageTimelineBehaviorConfig;

            // Create conditional instances only if they were configured
            if ( Zen.Utilities.exists( config.startConditions ) ) {
                this._startConditions = new Zen.Conditional( config.startConditions );
            }
            if ( Zen.Utilities.exists( config.stopConditions ) ) {
                this._stopConditions = new Zen.Conditional( config.stopConditions );
            }

            // Register listeners for the start and stop messages
            for ( let message of this._startMessages ) {
                this.subscribe( message, this.onStartMessage.bind( this ) );
            }
            for ( let message of this._stopMessages ) {
                this.subscribe( message, this.onStopMessage.bind( this ) );
            }
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            // Start automatically if there are no start messages to trigger the timeline
            if ( !Zen.Utilities.exists( this._startMessages ) || this._startMessages.length === 0 ) {
                this.startTimeline();
            }
        }

        /**
         * Performs update routines on this behavior.
         * @param deltaTime The delta time in milliseconds since the last frame.
         */
        public update( deltaTime: number ): void {
            super.update( deltaTime );

            // Exit early if the timeline is not in-progress
            if ( !this._isRunning ) {
                return;
            }

            // Apply deltaTime to the in-progress timeline, triggering timeline events as appropriate
            this.advanceTimeline( deltaTime );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new MessageTimelineBehavior( this._config as MessageTimelineBehaviorConfig );
        }

        /**
         * Validate the start conditions, if defined, and then start the timeline sequence if its not already running or is configured
         * to be interrupted and restarted.
         * @param message The Zen message received.
         * @returns Whether the message was handled or not.
         */
        protected onStartMessage( message: Zen.IMessage ): boolean {

            // Test start conditions, if defined, and exit early if they don't pass
            if ( Zen.Utilities.exists( this._startConditions ) ) {
                if ( !this._startConditions.evaluate( message.parcel ) ) {
                    return false;
                }
            }

            // Only start the timeline if its not running or configured to restart
            if ( !this._isRunning || this.restartOnStartMessage ) {
                this.startTimeline();
            }

            return true;
        }

        /**
         * Validate the stop conditions, if defined, and then ensure the timeline stops progressing immediately.
         * @param message The Zen message received.
         * @returns Whether the message was handled or not.
         */
        protected onStopMessage( message: Zen.IMessage ): boolean {

            // Test stop conditions, if defined, and exit early if they don't pass
            if ( Zen.Utilities.exists( this._stopConditions ) ) {
                if ( !this._stopConditions.evaluate( message.parcel ) ) {
                    return false;
                }
            }

            this.stopTimeline();

            return true;
        }

        /**
         * Setup the timeline to begin progressing from the start of the defined sequence.
         */
        protected startTimeline(): void {
            this._isRunning = true;
            this._loopCount = 0;
            this._timelineEventIndex = 0;
            this._elapsedTime = 0;

            this._nextEvent = this._timeline[0];
        }

        /**
         * Stop progressing the timeline and destroy the behavior, if configured.
         */
        protected stopTimeline(): void {
            this._isRunning = false;
            this._nextEvent = undefined;

            if ( this._config.destroyAfterTrigger ) {
                this.destroy();
            }
        }

        /**
         * Apply an amount of time toward the timeline, handling timeline events when appropriate.
         * @param deltaTime The delta time in milliseconds since the last frame.
         */
        protected advanceTimeline( deltaTime: number ): void {
            this._elapsedTime += deltaTime;

            while ( Zen.Utilities.exists( this._nextEvent ) && ( this._elapsedTime >= this._nextEvent.time ) ) {
                this.handleTimelineEvent( this._nextEvent );
                this.setupNextEvent();
            }
        }

        /**
         * Execute whatever contents are defined for the provided timeline event.
         * @param event The timeline event to be handled.
         */
        protected handleTimelineEvent( event: ITimelineEvent ): void {

            if ( event.conditions?.evaluate() ?? true ) {
                Zen.Message.postPackages( event.messages );
            } else {
                Zen.Message.postPackages( event.messagesOnConditionsFail );
            }
        }

        /**
         * Advance which event is tracked next on the timeline.
         */
        protected setupNextEvent(): void {
            this._timelineEventIndex++;
            if ( this._timelineEventIndex >= this._timeline.length ) {
                if ( !this.loopTimeline() ) {
                    return;
                }
            }
            this._nextEvent = this._timeline[this._timelineEventIndex];
        }

        /**
         * Attempt to wrap the timeline, applying any overflow time toward the next iteration.  If the maximum number of loops have
         * occurred then stop the timeline advancement.
         * @returns Whether the loop was successful or not.
         */
        protected loopTimeline(): boolean {
            if ( this.maximumLoops > 0 ) {
                this._loopCount++;
                if ( this._loopCount >= this.maximumLoops ) {
                    this.stopTimeline();
                    return false;
                }
            }
            this._timelineEventIndex = 0;
            this._elapsedTime -= this._timeline[this._timeline.length - 1].time;
            this._elapsedTime = Math.max( this._elapsedTime, 0 );
            return true;
        }
    }
}