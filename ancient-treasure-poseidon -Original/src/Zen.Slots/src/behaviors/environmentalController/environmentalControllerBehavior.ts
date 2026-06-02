module Zen {

    /**
     * Handles assigning fixed timings for recurring event messages to be posted which can be subscribed to by environmental effect
     * animations, behaviors and sound triggers. Configure the recurring time in seconds for a message to be posted, the message(s)
     * that should be posted when the time has passed and a chance from 0.0 to 1.0 for the message to be posted when the time comes.
     * All messages defined will be posted when the timer exceeds the value in duration.
     */
    export class EnvironmentalControllerBehavior extends Zen.BaseBehavior {

        private _elapsedTime: number = 0.0;
        private _targetTime: number = 0.0;
        private _iterationsCompleted: number = 0;

        /**
         * Casted config reference.
         */
        protected _config: EnvironmentalControllerBehaviorConfig;

        /**
         * The amount of time in seconds that should pass before an evaluation on whether to post the messages occurs.
         */
        public duration: number;

        /**
         * The minimum amount of time in seconds that should pass before the messages are posted.
         */
        public minDuration: number;

        /**
         * The maximum amount of time in seconds that should pass before the messages are posted.
         */
        public maxDuration: number;

        /**
         * The messages to post when a timer iteration completes.
         */
        public onTimerEndMessages: Zen.MessagePackage[];

        /**
         * The conditions which must pass when the timer elapses for the messages to post and for iteration to occur.
         */
        public timerEndConditions: Zen.Conditional;

        /**
         * The conditions which must pass when a start message is received to activate the behavior properly.
         */
        public startConditions: Zen.Conditional;

        /**
         * The chance from 0 to 1 that messages will be posted when the duration ends, where 0 means no chance and 1 means 100% chance.
         * Default: 1.0
         */
        public chanceToPost: number = 1.0;

        /**
         * Conditional to see if we want to the controller to loop
         * Default: true
         */
        public loop: boolean = true;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: EnvironmentalControllerBehaviorConfig ) {
            super( config );
            this._config = config;

            this.duration = config.duration;
            this.minDuration = config.minDuration;
            this.maxDuration = config.maxDuration;
            this.chanceToPost = config.chanceToPost;
            this.loop = config.loop;

            if ( Utilities.exists( config.onTimerEndMessages ) ) {
                this.onTimerEndMessages = Zen.MessagePackage.fromJsonArray( config.onTimerEndMessages );
            }

            if ( Utilities.exists( config.timerEndConditions ) ) {
                this.timerEndConditions = new Zen.Conditional( config.timerEndConditions );
            }

            if ( Utilities.exists( config.startConditions ) ) {
                this.startConditions = new Zen.Conditional( config.startConditions );
            }

            for ( const timerResetCode of config.timerResetMessages ) {
                this.subscribe( timerResetCode, this.onTimerReset.bind( this ) );
            }

            for ( const fullResetCode of config.fullResetMessages ) {
                this.subscribe( fullResetCode, this.onFullReset.bind( this ) );
            }

            for ( const startCodes of config.startMessages ) {
                this.subscribe( startCodes, this.onStartMessage.bind( this ) );
            }

            for ( const stopCodes of config.stopMessages ) {
                this.subscribe( stopCodes, this.onStopMessage.bind( this ) );
            }

            this.updateTargetTime();
        }

        /**
         * Releases resources held by this behavior. ( In this case only the messages array )
         */
        public destroy(): void {
            super.destroy();
            this.onTimerEndMessages.length = 0;
            this.onTimerEndMessages = undefined;
        }

        /**
         * Returns a new clone of this behavior instance.
         */
        public clone(): EnvironmentalControllerBehavior {
            return new EnvironmentalControllerBehavior( this._config as EnvironmentalControllerBehaviorConfig );
        }

        /**
         * The update method, called once per frame for active behaviors.
         * @param dt The delta time since the last update was called by the game
         */
        public update( dt: number ) {
            if ( !this.isActive ) {
                return;
            }

            super.update( dt );

            this._elapsedTime += dt;
            if ( this._elapsedTime >= this._targetTime ) {
                this.checkAndPost();
                ++this._iterationsCompleted;
                if ( this.loop ) {
                    this.updateTargetTime();
                } else {
                    this.isActive = false;
                }
            }
        }

        /**
         * Resets the current timer.
         */
        private onTimerReset(): boolean {
            this._elapsedTime = 0;
            return true;
        }

        /**
         * Fully resets, starting a new timer and clearing out the iteration count.
         */
        private onFullReset(): boolean {
            this._elapsedTime = 0;
            this._iterationsCompleted = 0;
            return true;
        }

        /**
         * Starts the timer, activating the behavior.
         */
        private onStartMessage( message: Zen.IMessage ): boolean {

            // Bail without starting if there are start conditions which fail evaluation.
            if ( this.startConditions !== undefined && !this.startConditions.evaluate( message.parcel ) ) {
                return false;
            }

            this.isActive = true;

            if ( this._config.attemptToPostOnStartMessage ) {
                this.checkAndPost();
            }

            return true;
        }

        /**
         * Stops the timer, deactivating the behavior.
         */
        private onStopMessage(): boolean {
            this.isActive = false;
            return true;
        }

        /**
         * Posts all configured message if a randomness check passes based on the configured post chance.
         */
        private checkAndPost(): void {

            // Bail without iterating at all if there are trigger conditions which fail evaluation.
            if ( this.timerEndConditions !== undefined && !this.timerEndConditions.evaluate() ) {
                return;
            }

            // Do not post messages - we failed the message posting saving throw
            const randomNumber = Math.random();
            if ( randomNumber > this.chanceToPost ) {
                return;
            }

            Zen.Message.postPackages( this.onTimerEndMessages, { iterations: this._iterationsCompleted } );
        }

        /**
         * Updates the target time to the configured duration or to a random value within the configured range.
         */
        private updateTargetTime(): void {
            this._elapsedTime -= this._targetTime;

            // Reassign target time or randomize it if we were configured with a range.
            if ( this.duration !== undefined ) {
                this._targetTime = this.duration;
            } else {
                this._targetTime = Zen.NumberUtilities.getRandomNumber( this.minDuration, this.maxDuration );
            }

            // Add the initial delay if we're still on the first iteration.
            if ( this._iterationsCompleted === 0 ) {
                this._targetTime += this._config.initialDelay;
            }
        }
    }
}