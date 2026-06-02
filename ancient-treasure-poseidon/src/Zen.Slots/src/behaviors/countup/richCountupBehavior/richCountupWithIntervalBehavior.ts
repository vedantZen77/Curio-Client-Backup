module Zen.Slots {

    /**
     * The state of this behavior.
     */
    enum RichCountupWithIntervalState {

        /**
         * The count is currently counting up.
         */
        COUNTUP_STEP = "COUNTUP_STEP",

        /**
         * The pause has started and waiting for the
         * complete message to continue
         */
        INTERVAL_STEP = "INTERVAL_STEP",
    }

    /**
     * Adds intermediate steps in the RichCountupBehavior.
     * If intervals are sent with the trigger message, then when
     * each interval is reached, send a message out and wait for
     * a complete message before continuing the count-up.
     */
    export class RichCountupWithIntervalBehavior extends Zen.Slots.RichCountupBehavior {

        private _intervalState: RichCountupWithIntervalState = RichCountupWithIntervalState.COUNTUP_STEP;

        /**
         * The processed intervals passed in the trigger message
         */
        protected _intervals: RichCountupInterval[] = [];

        /**
         * The current interval that is executing
         */
        protected _currentInterval: RichCountupInterval;

        /**
         * Casted config instance.
         */
        protected _config: RichCountupWithIntervalConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: RichCountupWithIntervalConfig ) {
            super( config );
            this._config = config;

            this.subscribe( this._config.continueCountupMessage, this.continueCountup.bind( this ) );
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );

            // Listen for messages which interrupt individual countup intervals
            if ( this._config.interruptIntervalMessage !== undefined ) {
                for ( let messageCode of this._config.interruptIntervalMessage ) {
                    this.subscribe( messageCode, this.onInterruptInterval.bind( this ) );
                }
            }
        }

        /**
         * Frame update method.
         * @param delta The delta time since the last frame, in seconds
         */
        public update( delta: number ): void {
            switch ( this._intervalState ) {
                case RichCountupWithIntervalState.COUNTUP_STEP:
                    super.update( delta );
                    break;
                case RichCountupWithIntervalState.INTERVAL_STEP:
                    this.doIntervalStep( delta );
                    break;
            }
        }

        /**
         * An interrupt message was received.
         * @param message The message to be handled.
         */
        public onInterrupt( message?: Zen.IMessage ): boolean {

            // If not currently counting just pass the interrupt
            // to the parent class for processing.
            if ( this.isCounting() ) {

                // force the state to COUNTUP to send the update calls
                // to the parent class.
                this._intervalState = RichCountupWithIntervalState.COUNTUP_STEP;

                // if there is a count-up tween and there is a
                // current interval:
                //       remove the current count-up tween
                //       pop all intervals
                //       setup the final count-up tween
                // this sets up the parent class to correctly
                // handle the interrupt as if it was a single
                // count-up.
                //
                // If the tween doesn't exist or there is not a current
                // interval, then the parent class is already setup
                // to process the interrupt correctly
                if ( Zen.Utilities.exists( this._tween ) &&
                    Zen.Utilities.exists( this._currentInterval ) ) {
                    this._tween.onComplete( undefined );
                    this._tween.destroy();
                    this._tween = undefined;

                    this._intervals = [];
                    this.setupNextCountUpTween();
                }

            }
            return super.onInterrupt( message );
        }

        /**
         * Pull the intervals from the parameters
         * Pass the parameters up to the parent class
         * for further processing.
         * @param parameters The parameters determining how the values of the new countup.
         */
        protected startNewCountup( parameters: IRichCountupWithIntervalStartData ): void {

            const intervals = parameters.pauseAtIntervals ?? [];

            // Sort the intervals to make sure they are always increasing.
            intervals.sort( ( n1, n2 ) => n1 - n2 );

            this._intervals = [];

            // start the interval id's at 0
            let nextId = 0;

            // this is the lower value for each interval
            // start the first interval at the starting value
            // for the overall countup
            let lowerIntervalBound = parameters.startingValue;


            intervals.forEach( interval => {

                // in order for an interval to be valid it must be
                // greater than the end value of the last interval
                // and less than the ending count.
                if ( interval <= lowerIntervalBound || interval >= parameters.totalWin ) {
                    // ignore an interval if it is out of range.
                    // i
                    // interval is not in range.
                    return;
                }

                // Create the new interval and store it.
                const newInterval = new RichCountupInterval( nextId, lowerIntervalBound, interval, parameters.startingValue );
                this._intervals.push( newInterval );

                // Increment the id, and set the end value to be
                // the lowerBound of the next interval.
                nextId++;
                lowerIntervalBound = interval;

            } );

            this._intervalState = RichCountupWithIntervalState.COUNTUP_STEP;

            super.startNewCountup( parameters );
        }

        /**
         * Setup the initial count-up tween.
         */
        protected configureInitialCountUpTween(): void {
            if ( this._intervals.length > 0 ) {

                // if there are intervals,
                // setup the first interval tween
                this.setupNextCountUpTween();
            } else {

                // there are no intervals,
                // pass it up to the parent to
                // treat this as a normal count-up
                super.configureInitialCountUpTween();
            }
        }

        /**
         * Sets up the next countup tween.
         */
        protected setupNextCountUpTween(): void {
            if ( this._intervals.length > 0 ) {

                // if there are intervals left,
                // pop the next one, setup the tween
                // and set it as the current interval.
                this._currentInterval = this._intervals.shift();

                const from = this._currentInterval.getStart();
                const to = this._currentInterval.getEnd();
                const duration = this.getIntervalDuration( to - from );

                this.setupCountupTween( from, to, duration,
                    this.updateOwningText.bind( this ), this.countupReachedInterval.bind( this ) );
            } else {

                const from = this._currentInterval.getEnd();
                const to = this._totalWin;
                const duration = this.getIntervalDuration( to - from );

                // no intervals left, setup the tween to
                // go from the last end value to the end value
                // set it up so the parent class handles the processing
                // when it reaches the end.
                this.setupCountupTween( from, to, duration,
                    this.updateOwningText.bind( this ), this.transitionToLinger.bind( this ) );
                this._currentInterval = undefined;
            }
            this.updateCountupRate();
        }

        /**
         * The countup's effective duration is factor of this duration value and the countup rate over the course
         * of the countup.  This duration value is calculated as 1 multiple of the bet per second but uses the current
         * countup range for the multiple calculation for each interval instead of the fixed total bet.
         * @param countupRange The number range for the current interval to calulate the duration for.
         */
        protected getIntervalDuration( countupRange: number ): number {
            return countupRange / this._activeBet;
        }

        /**
         * The count-up has reached the end value of
         * an interval.
         */
        protected countupReachedInterval(): void {

            // Prevent update calls to the parent.
            this._intervalState = RichCountupWithIntervalState.INTERVAL_STEP;

            // send the reached interval message package
            // the parcel contains the interval id, and the count-up
            // value
            Zen.Message.postPackages( this._config.reachedIntervalMessage,
                { id: this._currentInterval.getId(), countupValue: this._currentInterval.getEnd() } );

            // Stop the tally sound during presentation.
            // postPackages checks for the existence of the package
            Zen.Message.postPackages( this._config.stopTallySoundMessages );
        }

        /**
         * Update method during INTERVAL_STEP
         * nothing to do.  This is here mainly
         * to block the update message from going to
         * the parent class.  Also can be used
         * by subclasses if needed.
         * @param delta time since last update
         */
        protected doIntervalStep( delta: number ): void {
            // Intentionally blank; template method
        }

        /**
         * The continue countup message has been received.
         * @param message The message to be handled.
         */
        protected continueCountup( message: IMessage ): void {

            // Only process the message if there is an outstanding
            // pause.
            if ( this._intervalState === RichCountupWithIntervalState.INTERVAL_STEP ) {

                const checkId: boolean = this._config.reconcileIdToContinue;
                const idsMatch: boolean = ( message.parcel?.id === this._currentInterval.getId() );

                // if checkId is false, always continue
                // if checkId is true, only continue if intervalId's match

                // Truth Table:
                // checkId |      idsMatch
                //         |  false     |  true    |
                // --------+------------+----------+
                //   false |  continue  | continue |
                // --------+------------+----------+
                //   true  |  ignore    | continue |
                // --------+------------+----------+

                if ( !checkId || idsMatch ) {

                    // either the id's match or not configured to care
                    // allow the parent update calls.
                    this._intervalState = RichCountupWithIntervalState.COUNTUP_STEP;

                    // setup the next count-up tween
                    this.setupNextCountUpTween();

                    // Presentation done start the tally sound again.
                    // postPackages checks for the existence of the package
                    Zen.Message.postPackages( this._config.startTallySoundMessages );
                }
            }
        }

        /**
         * When a countup is counting (with further intervals remaining or not) then interrupt the
         * current countup.  If this countup is an interval then the interval reached message posts
         * and the behavior waits to be resumed.  If there are no more intervals pending then divert
         * to the broader countup interrupt which completes the entire countup.
         * @param message The message to be handled.
         */
        private onInterruptInterval( message?: Zen.IMessage ): boolean {

            // Can only interrupt an interval while one is counting up
            if ( !this.isCounting() || this._intervalState !== RichCountupWithIntervalState.COUNTUP_STEP ) {
                return false;
            }

            if ( Zen.Utilities.exists( this._currentInterval ) ) {
                this._tween?.applyTriggerAction( TweenTriggerAction.SKIP );
            } else {
                this.onInterrupt( message );
            }

            return true;
        }
    }
}