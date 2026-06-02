/// <reference path="../interpolate.ts" />

module Zen {

    /**
     * Since multiple fields can be provided to be tweened simultaneously, a TweenEntry is created for each field to be tweened
     * to keep track of the bounds of its tween timeline.
     */
    interface ITweenEntry {

        /** The value the field is starting at. */
        from: number;

        /** The value the field is tweening towards. */
        to: number;
    }

    /**
     * Stores state and performs a tween on specific numeric object properties. Tweens can accept both a 'from' and 'to' Dictionary, each of which is a
     * mapping of a fully qualified path to a numeric object field within the target object to the value it should tween from or to, respectively. If a
     * value is only provided in one of these Dictionaries and not the other, the other value will default to the current value of that field. For example,
     * a value in the 'to' Dictionary of '"transform.position.x": 100' would tween the object's x-position from its current value to 100. Of course, if a
     * "transform.position.x" value was specified in the 'from' object, it would tween from that value to 100 instead.
     * 
     * Additionally, any field in both the 'from' and 'to' objects can be passed as a string instead of a number, which is interpreted as relative to the
     * current field value. Using the above example, if the x-position was mapped to "100" instead of 100, it would tween from its current x to its current
     * x + 100 (i.e. 100 pixels to the right). These can be mixed and matched freely (a relative 'from' value can tween to the current value alongside another 
     * value tweening from a specified literal 'from' value to a relative 'to' value).
     */
    export class Tween implements IDestroyable {

        /**
         * Represents all of the options available to a tween and their default values.
         */
        public static readonly DEFAULT_OPTIONS: ITweenOptions = {
            amplitude: 1,
            autoRun: true,
            bezierControls: [0, 0, 1, 1],
            bounce: false,
            delay: 0,
            ease: Interpolate.linear,
            initialSeekPosition: 0,
            loop: false,
            loopDelay: 0,
            maximumLoops: 0,
            messagesOnStart: undefined,
            messagesOnComplete: undefined,
            messagesOnBounce: undefined,
            messagesOnLoop: undefined,
            onBounce: undefined,
            onBounceParams: [],
            onComplete: undefined,
            onCompleteParams: [],
            onLoop: undefined,
            onLoopParams: [],
            onStart: undefined,
            onStartParams: [],
            onUpdate: undefined,
            onUpdateParams: [],
            paused: false,
            period: 1,
            persist: false,
            timeScale: 1
        };

        /**
         * A map of common bezier curve names to the bezier controls.
         */
        public static readonly BEZIER_EASING: Dictionary<BezierControls> = {
            ease: [0.25, 0.1, 0.25, 1],
            easeIn: [0.42, 0, 1, 1],
            easeInOut: [0.42, 0, 0.58, 1],
            easeOut: [0, 0, 0.58, 1]
        };

        /**
         * A mapping of the names of fields to be tweened to that field's starting and ending values.
         */
        private _tweenEntries: Dictionary<ITweenEntry>;

        /**
         * Misc internal values used for timeline progression and callbacks.
         */
        private _hasRunStartCallback: boolean;
        private _currentTime: number;
        private _numLoopsCompleted: number;
        private _currentDelay: number;
        private _isDestroyed: boolean = false;
        private _from: TweenTargets;
        private _to: TweenTargets;
        private _hasBuiltEntries: boolean = false;
        private _paused: boolean = false;
        private _deviceOverrides: IDeviceOverrides;

        /**
         * The object whose field will be tweened.
         */
        public readonly targetObject: object;

        /**
         * How long this tween will take to complete overall, in seconds. To get the time remaining, use timeRemaining.
         */
        public duration: number;

        /**
         * True if the tween is currently in reverse. Only used if _bounce is true.
         */
        public reversed: boolean;

        /**
         * This tween's current options. These are dynamically modifiable.
         */
        public options: ITweenOptions;

        /**
         * Creates a new tween which interpolates a specific field on a target object. This can't externally be called directly -- use to, from, and toFrom.
         * @param targetObject The object whose field will be tweened.
         * @param duration How long this tween will take to complete overall. To get the time remaining, use the timeRemaining getter.
         * @param from Mapping of the full path to a field to be tweened to the value it should end at. Supports sub-fields (e.g. "transform.x")
         * If a field is provided in 'to' but not here, it will tween to its current value. Strings are interpreted as relative to the current value.
         * @param to Mapping of the full path to a field to be tweened to the value it should end at. Supports sub-fields (e.g. "transform.x")
         * If a field is provided in 'from' but not here, it will tween to its current value. Strings are interpreted as relative to the current value.
         * @param options (Optional) The extra options defining how this tween should run.
         * @param deviceOverrides (Optional) Device overrides that this tween should use for updating on orientation change.
         */
        private constructor(
            targetObject: object,
            duration: number,
            from: TweenTargets,
            to: TweenTargets,
            options: ITweenOptions = {},
            deviceOverrides?: IDeviceOverrides
        ) {

            // Grab and instantiate some basic fields
            this.targetObject = targetObject;
            this._tweenEntries = {};
            this._hasRunStartCallback = false;
            this._currentTime = 0;
            this._numLoopsCompleted = 0;
            this._deviceOverrides = deviceOverrides;
            this.reversed = false;

            // Build out an options object with the default values as the static default options definition.
            this.options = {
                ...Tween.DEFAULT_OPTIONS,
                ...options,
                messagesOnStart: ( options.messagesOnStart ? MessagePackage.fromJsonArray( options.messagesOnStart ) : undefined ),
                messagesOnComplete: ( options.messagesOnComplete ? MessagePackage.fromJsonArray( options.messagesOnComplete ) : undefined ),
                messagesOnBounce: ( options.messagesOnBounce ? MessagePackage.fromJsonArray( options.messagesOnBounce ) : undefined ),
                messagesOnLoop: ( options.messagesOnLoop ? MessagePackage.fromJsonArray( options.messagesOnLoop ) : undefined )
            };

            // Ensure parameter objects are wrapped as arrays.
            this.options.onStartParams = ArrayUtilities.wrapAsArray( this.options.onStartParams );
            this.options.onUpdateParams = ArrayUtilities.wrapAsArray( this.options.onUpdateParams );
            this.options.onBounceParams = ArrayUtilities.wrapAsArray( this.options.onBounceParams );
            this.options.onLoopParams = ArrayUtilities.wrapAsArray( this.options.onLoopParams );
            this.options.onCompleteParams = ArrayUtilities.wrapAsArray( this.options.onCompleteParams );

            // Start off paused if autoRun is set to false in the tween options.
            this.paused = !this.options.autoRun;
            this._currentDelay = this.options.delay;

            // Ensure duration is at least 0.
            this.duration = Math.max( duration, 0 );

            // If the ease function was defined as a string, assume it's an entry in the interpolate function map.
            if ( typeof this.options.ease === "string" ) {
                this.options.ease = Zen.Interpolate.InterpolateMap[String( this.options.ease ).toUpperCase()];
            }

            // Ensure a valid easing function was found.
            if ( this.options.ease !== undefined && typeof this.options.ease !== "function" ) {
                throw new InvalidTweenConfigError( "A tween was created directly with an interpolator which isn't a function (" +
                    this.options.ease + "). Interpolators must be functions which return a number." );
            }

            // If the bezier controls were defined as a string, assume it's an entry in the bezier controls default parameters map.
            if ( typeof this.options.bezierControls === "string" ) {
                this.options.bezierControls = Tween.BEZIER_EASING[this.options.bezierControls];
            }

            // If there was a delay, wait to build out the tween values until the delay ends.
            this._from = from;
            this._to = to;
            if ( this.options.delay <= 0 && !this.paused ) {
                this.buildEntries();
            }

            // Self-register with the manager so we receive updates.
            TweenManager.addTween( this );
        }

        /**
         * Removes the tween from the manager's update list and clears out some data associated with it.
         */
        public destroy(): void {
            if ( this._isDestroyed ) {
                return;
            }

            this._isDestroyed = true;
            this.callOnCompleteCallback();

            if ( Utilities.exists( this._deviceOverrides ) ) {
                BrowserManager.ORIENTATION_CHANGED_SIGNAL.unregisterListener( this );
                this._deviceOverrides = undefined;
            }

            if ( Utilities.exists( this.options ) ) {
                this.options.onStart = undefined;
                this.options.onUpdate = undefined;
                this.options.onComplete = undefined;
                this.options.onBounce = undefined;
                this.options.onLoop = undefined;
                this.options = undefined;
            }

            // Prevent setting pause from causing an exception
            this._hasBuiltEntries = true;

            TweenManager.removeTween( this );
            this._tweenEntries = undefined;
        }

        /**
         * Can be used by anything holding a reference to determine whether or not this tween has already destroyed, meaning
         * it has cleared all callback references and entries and has requested itself to be removed from the TweenManager.
         */
        public get isDestroyed(): boolean {
            return this._isDestroyed;
        }

        /**
         * Sets the timeScale of the tween
         * @param timeScale the new timeScale
         * @returns This tween after its time scale has been updated.
         */
        public setTimeScale( timeScale: number ): Tween {
            if ( this._isDestroyed ) {
                return undefined;
            }

            this.options.timeScale = timeScale;

            return this;
        }

        /**
         * Creates a tween for the target object with specified ending values and with the initial values assumed to be its current values.
         * @param target The object to be tween.
         * @param duration How long the tween will take to complete overall.
         * @param to A map of the tweened field names to the values they should end at.
         * @param options The tween's extra options (e.g. loop, bounce, delay)
         * @returns The created tween instance.
         */
        public static to( target: object, duration: number, to: TweenTargets, options?: ITweenOptions ): Tween {
            return new Tween( target, duration, {}, to, options );
        }

        /**
         * Creates a tween for the target object with specified starting values and with the ending values assumed to be its current values.
         * @param target The object to be tween.
         * @param duration How long the tween will take to complete overall.
         * @param from A map of the tweened field names to the values they should start at.
         * @param options The tween's extra options (e.g. loop, bounce, delay)
         * @returns The created tween instance.
         */
        public static from( target: object, duration: number, from: TweenTargets, options?: ITweenOptions ): Tween {
            return new Tween( target, duration, from, {}, options );
        }

        /**
         * Creates a tween for the target object with both the starting and ending values specified by the user.
         * @param target The object to tween.
         * @param duration How long the tween will take to complete overall.
         * @param from A map of the tweened field names to the values they should start at.
         * @param to A map of the tweened field names to the values they should end at.
         * @param options The tween's extra options (e.g. loop, bounce, delay)
         * @returns The created tween instance.
         */
        public static fromTo( target: object, duration: number, from: TweenTargets, to: TweenTargets, options?: ITweenOptions ): Tween {
            return new Tween( target, duration, from, to, options );
        }

        /**
         * Creates a tween for the target object from a raw configuration.
         * @param target The object to be tween.
         * @param config The tween config defining the tween to perform.
         * @returns The created tween instance.
         */
        public static fromJson( target: object, config: ITweenConfig ): Tween {

            /**
             * If the passed tween-shaped config has not been properly parsed as a concrete tween config, do so now.
             * This ensures the proper validations are done against the tween config.
             */
            if ( !( config instanceof TweenConfig ) ) {
                config = new TweenConfig( config );
            }

            return new Tween( target, config.duration, config.from, config.to, config.options, config.deviceOverrides );
        }

        /**
         * Tweens objects to the target values in the order they're passed, staggering the start times by a specified amount.
         * @param targets The objects to tween.
         * @param staggerAmount How long after each target it should take for the next one's tween to start.
         * @param duration How long the tween will take to complete for each individual target.
         * @param to A map of the tweened field names to the values they should end at.
         * @param options (Optional) The tween's extra options (e.g. loop, bounce, delay).
         * @returns The created tween instances.
         */
        public static staggerTo( targets: object[], staggerAmount: number, duration: number, to: TweenTargets, options?: ITweenOptions ): Tween[] {
            return Tween.stagger( targets, staggerAmount, duration, {}, to, options );
        }

        /**
         * Tweens objects from the specified values to their current values in the order they're passed, staggering the start times by a specified amount.
         * @param targets The objects to tween.
         * @param staggerAmount How long after each target it should take for the next one's tween to start.
         * @param duration How long the tween will take to complete for each individual target.
         * @param from A map of the tweened field names to the values they should start at.
         * @param options (Optional) The tween's extra options (e.g. loop, bounce, delay).
         * @returns The created tween instances.
         */
        public static staggerFrom( targets: object[], staggerAmount: number, duration: number, from: TweenTargets, options?: ITweenOptions ): Tween[] {
            return Tween.stagger( targets, staggerAmount, duration, from, {}, options );
        }

        /**
         * Tweens objects in the order they're passed with specified start and end values, staggering the start times by a specified amount.
         * @param targets The objects to tween.
         * @param staggerAmount How long after each target it should take for the next one's tween to start.
         * @param duration How long the tween will take to complete overall.
         * @param from A map of the tweened field names to the values they should start at.
         * @param to A map of the tweened field names to the values they should end at.
         * @param options (Optional) The tween's extra options (e.g. loop, bounce, delay).
         * @returns The created tween instances.
         */
        public static staggerFromTo(
            targets: object[],
            staggerAmount: number,
            duration: number,
            from: TweenTargets,
            to: TweenTargets,
            options?: ITweenOptions
        ): Tween[] {
            return Tween.stagger( targets, staggerAmount, duration, from, to, options );
        }

        /**
         * Gets the number of seconds remaining before this tween completes, in seconds, respecting loops, delays, and time scale.
         * @returns The number of seconds remaining before this tween would naturally complete.
         */
        public get timeRemaining(): number {
            if ( this._isDestroyed ) {
                return 0;
            }

            // If looping forever, the time remaining is infinite
            if ( this.options.loop && this.options.maximumLoops === 0 ) {
                return Number.POSITIVE_INFINITY;
            }

            // If timescale is 0 or negative, the time remaining is infinite
            if ( this.options.timeScale <= 0.0 ) {
                return Number.POSITIVE_INFINITY;
            }

            // Get the time remaining in the current loop, or in the first loop if the tween is still in the delay phase
            let timeRemainingInCurrentLoop: number;
            if ( this.options.bounce ) {
                if ( this.reversed ) {
                    timeRemainingInCurrentLoop = this._currentTime;
                } else {
                    timeRemainingInCurrentLoop = 2.0 * this.duration - this._currentTime;
                }
            } else {
                timeRemainingInCurrentLoop = this.duration - this._currentTime;
            }

            // Get the time remaining in loops after the current one, or after the first one if the tween is still in the delay phase
            let timeRemainingInFutureLoops = 0;
            if ( this.options.loop ) {
                timeRemainingInFutureLoops = this.duration * ( this.options.maximumLoops - this._numLoopsCompleted - 1 );
                if ( this.options.bounce ) {
                    timeRemainingInFutureLoops *= 2.0;
                }
            }

            // Return the total time remaining
            return ( this._currentDelay + timeRemainingInCurrentLoop + timeRemainingInFutureLoops ) / this.options.timeScale;
        }

        /**
         * Gets the amount of progress this tween has made towards completion as a scalar from 0 to 1 with 1 being complete.
         * @returns The normalized position this tween has progressed through its timeline (from 0 to 1).
         */
        public get timelinePosition(): number {
            if ( this.duration > 0 ) {
                return this.currentTime / this.duration;
            } else {
                return 1;
            }
        }

        /**
         * How far this tween has progressed through to its completion, in seconds. To get the timeline position from 0 to 1, use timelinePosition.
         * @returns The number of seconds this tween has progressed through its timeline.
         */
        public get currentTime(): number {
            return this._currentTime;
        }

        /**
         * Represents whether or not this tween is currently paused.
         * @returns True if this tween is currently paused.
         */
        public get paused(): boolean {
            return this._paused;
        }

        /**
         * Sets the pause state. If we're being unpaused and the tween entries haven't been built yet, this will trigger the entries to build.
         * @param value The new pause state.
         */
        public set paused( value: boolean ) {
            this._paused = value;
            if ( !value && !this._hasBuiltEntries ) {
                this.buildEntries();
            }
        }

        /**
         * Applies a trigger action to this tween, causing varying effects based on the trigger action.
         * This is mainly useful for configuration scenarios where you want to trigger effects on the tween to take place at a certain time.
         * @param triggerAction The trigger action to apply to the tween.
         * @returns This tween after the trigger action has been applied.
         */
        public applyTriggerAction( triggerAction: TweenTriggerAction ): Tween {
            if ( this._isDestroyed ) {
                return this;
            }

            switch ( triggerAction ) {
                case TweenTriggerAction.START:
                    this.restart();
                    break;
                case TweenTriggerAction.REVERSE:
                    this.reverse();
                    break;
                case TweenTriggerAction.SKIP:
                    this.seek( 1 );
                    break;
                case TweenTriggerAction.RESET:
                    this.seek( 1 );
                    this.restart();
                    this.paused = true;
                    break;
                case TweenTriggerAction.INTERRUPT_SEEK_END:
                    if ( !this.paused ) {
                        this.seek( 1 );
                    }
                    break;
                case TweenTriggerAction.DESTROY:
                    this.destroy();
                    break;
                case TweenTriggerAction.STOP_LOOPING:
                    this.options.loop = false;
                    break;
                case TweenTriggerAction.INTERRUPT:
                    this.paused = true;
                    break;
            }

            return this;
        }

        /**
         * Handle orientation changes. This callback will only be registered for tweens which are provided device overrides
         * upon instantiation.
         * @param deviceOverride The overrides for mobile.
         */
        public handleDeviceOverride( deviceOverride: any ): void {

            const orientationConfig = this._deviceOverrides?.mobile?.[deviceOverride];

            if ( orientationConfig !== undefined ) {

                // Manually update the from and to values via the tween's functions to do so.
                if ( Utilities.exists( orientationConfig.from ) ) {
                    this.updateTweenTargets( this._from, orientationConfig.from );
                }
                if ( Utilities.exists( orientationConfig.to ) ) {
                    this.updateTweenTargets( this._to, orientationConfig.to );
                }

                // Get the ease function via name like we normally do from configuration.
                if ( Utilities.exists( orientationConfig.ease ) ) {
                    const easeName: string = ( orientationConfig.ease as string ).toUpperCase();
                    const easeFunction = Zen.Interpolate.InterpolateMap[easeName];

                    if ( easeFunction !== undefined ) {
                        this.options.ease = easeFunction;
                    }
                }

                const { from, to, ease, ...newOptions } = orientationConfig;

                // Anything that's left can just be merged into the options.
                this.options = {
                    ...this.options,
                    ...newOptions,
                };

                // If the entries are already built, rebuild them now that our values have updated.
                // Otherwise the updates will automatically get picked up when the entries are built.
                if ( this._hasBuiltEntries ) {
                    this._hasBuiltEntries = false;
                    this.buildEntries();
                }
            }
        }

        /**
         * Performs a singular update tick, progressing the current time by delta (respecting time scaling) then updating interpolated values.
         * @param delta The delta time that has passed since the last update occurred.
         */
        public update( delta: number ): void {

            // Do not update if the _isDestroyed flag is set.
            if ( this._isDestroyed ) {
                return;
            }

            delta *= this.options.timeScale;

            // Return early if not loaded or in the middle of loading asset
            if ( this.targetObject instanceof GameEntity && this.targetObject.isLoaded === false ) {
                return;

                // Self-destroy anything which has become undefined.
            } else if ( !Utilities.exists( this.targetObject ) ) {
                zenDiagnostics.warn( "Warning: A tween is destroying itself because the object it targeted was undefined.", this );
                this.destroy();
                return;
            }

            // Wait for the delay to complete if one exists.
            if ( this._currentDelay > 0 ) {
                this._currentDelay -= delta;

                // If this update loop is what ended the start delay, build out the tween entries.
                if ( this._currentDelay <= 0 ) {
                    this.buildEntries();
                }
                return;
            }

            // Run first update procedures for onStart.
            if ( !this._hasRunStartCallback ) {

                // Run our start callback if we have one
                this.options.onStart?.( ...this.options.onStartParams );

                // Post start messages if they exist.
                if ( this.options.messagesOnStart !== undefined ) {
                    Zen.Message.postPackages( this.options.messagesOnStart, this );
                }

                this._hasRunStartCallback = true;
            }

            // Respect reversing in regards to which direction the current time moves.
            if ( this.reversed ) {
                this._currentTime -= delta;
            } else {
                this._currentTime += delta;
            }

            // Prevent overflow by clamping the time value.
            this._currentTime = NumberUtilities.clamp( this.currentTime, 0, this.duration );

            this.updateTarget();

            // Detect end points based on if we're reversing or not.
            // If we're not reversing, we end when the time surpasses the duration.
            if ( !this.reversed && this._currentTime >= this.duration ) {

                // If we've ended while not reversing, either bounce back or clean up.
                if ( this.options.bounce ) {
                    this.reversed = true;

                    // Run our bounce callback if we have one
                    this.options.onBounce?.( ...this.options.onBounceParams );

                    // Post the potential bounce messages.
                    if ( this.options.messagesOnBounce !== undefined ) {
                        Zen.Message.postPackages( this.options.messagesOnBounce, this );
                    }

                } else if ( this.options.loop ) {
                    this.attemptLoop();
                } else {
                    this.concludeTween();
                }

                // If we ARE reversing, we end when the time drops to 0 or below.
            } else if ( this.reversed && this._currentTime <= 0 ) {

                // If we've ended while reversing, either restart back or clean up.
                if ( this.options.loop ) {
                    this.attemptLoop();
                } else {
                    this.concludeTween();
                }
            }
        }

        /**
         * Seeks to a new timeline position, immediately updating the tween target.
         * @param newTimelinePosition The new position within the tween progression timeline as a normalized value from 0 to 1.
         * @returns This tween.
         */
        public seek( newTimelinePosition: number ): Tween {
            if ( !this._hasBuiltEntries ) {
                this.buildEntries();
            }
            if ( !this._isDestroyed ) {
                newTimelinePosition = NumberUtilities.clamp( newTimelinePosition, 0, 1 );
                this._currentTime = this.duration * newTimelinePosition;
                this.updateTarget();
            }
            return this;
        }

        /**
         * Restarts the tween, jumping back to the beginning as if it had never started or performed any loops, and
         * unpauses it.
         * @param restartPaused (Optional) Whether the tween should be paused after performing this restart. Default false.
         * @returns This tween after being restarted.
         */
        public restart( restartPaused: boolean = false ): Tween {
            if ( this._isDestroyed ) {
                return this;
            }

            this.reset( restartPaused );
            this.reversed = false;
            this.seek( this.options.initialSeekPosition );

            return this;
        }

        /**
         * Restarts the tween, jumping back to the end as if it had never started or performed any loops, and
         * unpauses it.
         * @param restartPaused (Optional) Whether the tween should be paused after performing this restart. Default false.
         * @returns This tween after being restarted.
         */
        public reverse( restartPaused: boolean = false ): Tween {
            if ( this._isDestroyed ) {
                return this;
            }

            this.reset( restartPaused );
            this.reversed = true;
            this.seek( 1 );

            return this;
        }

        /**
         * Creates a tweened "chained" to this one, i.e. one with its delay set so that it will run when this one. 
         * completes and which targets the same object.
         * @param duration The duration the appended tween should take to complete.
         * @param to A mapping of tweened fields and the values they should tween to.
         * @param options The tween's extra options (e.g. loop, bounce, amplitude).
         * @returns The newly chained tween. 
         */
        public to( duration: number, to: TweenTargets, options?: ITweenOptions ): Tween {

            if ( Utilities.exists( options.delay ) ) {
                options.delay += this.timeRemaining;
            } else {
                options.delay = this.timeRemaining;
            }

            if ( Utilities.exists( options.timeScale ) ) {
                options.delay *= options.timeScale;
            }

            return Tween.to( this.targetObject, duration, to, options );
        }

        /**
         * Sets the tween to loop, returning it. Mainly useful for chaining function calls on tween creation.
         * @param maximumLoops Optional. The number of times this tween should loop. Default -1, which is infinite.
         * @returns This tween.
         */
        public loop( maximumLoops: number = -1 ): Tween {
            if ( !this._isDestroyed ) {
                this.options.loop = true;
                this.options.maximumLoops = maximumLoops;
            }
            return this;
        }

        /**
         * Sets whether the tween bounces, then returns it. Mainly used for chaining function calls upon tween creation.
         * @param shouldBounce Optional. True if the tween should bounce, running in reverse upon completion. Default true.
         * @returns This tween.
         */
        public bounce( shouldBounce: boolean = true ): Tween {
            if ( !this._isDestroyed ) {
                this.options.bounce = shouldBounce;
            }
            return this;
        }

        /**
         * Sets the function to be called when the tween starts, then returns it. Mainly used for chaining function calls upon tween creation.
         * @param callback The function to call when the tween starts.
         * @param callbackParams Optional. The parameters to pass into the callback function.
         * @returns This tween.
         */
        public onStart( callback: Function, callbackParams: any[] = [] ): Tween {
            if ( !this._isDestroyed ) {
                this.options.onStart = callback;
                this.options.onStartParams = callbackParams;
            }
            return this;
        }

        /**
         * Sets the function to be called when the tween updates, then returns it. Mainly used for chaining function calls upon tween creation.
         * @param callback The function to call when the tween updates.
         * @param callbackParams Optional. The parameters to pass into the callback function.
         * @returns This tween.
         */
        public onUpdate( callback: Function, callbackParams: any[] = [] ): Tween {
            if ( !this._isDestroyed ) {
                this.options.onUpdate = callback;
                this.options.onUpdateParams = callbackParams;
            }
            return this;
        }

        /**
         * Sets the function to be called when the tween completes, then returns it. Mainly used for chaining function calls upon tween creation.
         * @param callback The function to call when the tween completes.
         * @param callbackParams Optional. The parameters to pass into the callback function.
         * @returns This tween.
         */
        public onComplete( callback: Function, callbackParams: any[] = [] ): Tween {
            if ( !this._isDestroyed ) {
                this.options.onComplete = callback;
                this.options.onCompleteParams = callbackParams;
            }
            return this;
        }

        /**
         * Sets the function to be called when the tween bounces, then returns it.
         * Mainly used for chaining function calls upon tween creation.
         * @param callback The function to call when the tween bounces.
         * @param callbackParams Optional. The parameters to pass into the callback function.
         * @returns This tween.
         */
        public onBounce( callback: Function, callbackParams: any[] = [] ): Tween {
            if ( !this._isDestroyed ) {
                this.options.onBounce = callback;
                this.options.onBounceParams = callbackParams;
            }
            return this;
        }

        /**
         * Sets the function to be called when the tween loops, then returns it.
         * Mainly used for chaining function calls upon tween creation.
         * @param callback The function to call when the tween loops.
         * @param callbackParams Optional. The parameters to pass into the callback function.
         * @returns This tween.
         */
        public onLoop( callback: Function, callbackParams: any[] = [] ): Tween {
            if ( !this._isDestroyed ) {
                this.options.onLoop = callback;
                this.options.onLoopParams = callbackParams;
            }
            return this;
        }

        /**
         * Resets a tween before it gets used
         * @param restartPaused (Optional) Whether the tween should be paused after performing this restart. Default false.
         */
        protected reset( restartPaused: boolean = false ): void {
            // Unregister any potential orientation change listener on restart.
            // The tween will register itself again if needed next time entries are built.
            if ( this._deviceOverrides !== undefined ) {
                BrowserManager.ORIENTATION_CHANGED_SIGNAL.unregisterListener( this );
            }

            this._hasRunStartCallback = false;
            this._hasBuiltEntries = false;
            this._tweenEntries = {};
            this._currentDelay = this.options.delay;
            this._numLoopsCompleted = 0;
            this.paused = restartPaused;
        }

        /**
         * Updates the targets in the given targets object to use the newly provided targets.
         * @param currentTargets A dictionary of tween targets, presumably the internal from or to objects.
         * @param newTargets The new target values for fields being tweened.
         * @returns This tween after the targets have been updated.
         */
        private updateTweenTargets( currentTargets: TweenTargets, newTargets: TweenTargets ): Tween {
            if ( this._isDestroyed ) {
                return this;
            }

            for ( let field in newTargets ) {
                if ( !newTargets.hasOwnProperty( field ) ) {
                    continue;
                }

                // Merge only into fields that already exist in the given targets object.
                if ( Utilities.exists( currentTargets[field] ) ) {
                    currentTargets[field] = newTargets[field];
                }
            }

            return this;
        }

        /**
         * Creates a tween operating on each of the target objects with each one starting staggerAmount seconds after the previous one.
         * @param targets The objects which will be tweened.
         * @param staggerAmount The amount of seconds after the previous each target's tween should begin. Not applied to the first target.
         * @param duration The number of seconds each target's tween should take.
         * @param from A mapping of the tweened fields to their starting values.
         * @param to A mapping of the tweened fields to their target values.
         * @param options The tween's extra options.
         * @returns All tweens created via the stagger.
         */
        private static stagger(
            targets: any[], staggerAmount: number, duration: number, from: TweenTargets, to: TweenTargets, options: ITweenOptions
        ): Tween[] {
            const createdTweens: Tween[] = [];
            const targetsLength = targets.length;

            // Build a new options object for each tween with the delay modified based on its stagger amount.
            for ( let i = 0; i < targetsLength; ++i ) {
                const newOptions = {
                    ...options,
                    delay: i * staggerAmount,
                };
                const newTween: Tween = new Tween( targets[i], duration, from, to, newOptions );
                createdTweens.push( newTween );
            }

            // Tween functions don't currently support a list of tweens so users would have to iterate and operate on
            // these themselves, but at least there's a data trail.
            return createdTweens;
        }

        /**
         * Updates the tween target's target fields based on the current timeline position.
         */
        private updateTarget(): void {
            if ( this._isDestroyed ) {
                return;
            }

            for ( let field of Object.keys( this._tweenEntries ) ) {
                const entry = this._tweenEntries[field];

                if ( this.options.ease === Interpolate.bezier ) {
                    const newValue = this.options.ease( entry.from, entry.to, this.timelinePosition,
                        this.options.bezierControls[0], this.options.bezierControls[1],
                        this.options.bezierControls[2], this.options.bezierControls[3] );
                    ObjectUtilities.setDeep( this.targetObject, field, newValue );
                } else {
                    const newValue = this.options.ease( entry.from, entry.to, this.timelinePosition,
                        this.options.amplitude, this.options.period );
                    ObjectUtilities.setDeep( this.targetObject, field, newValue );
                }
            }

            // Run our update callback if we have one
            if ( this.options !== undefined ) {
                if ( Utilities.exists( this.options.onUpdate ) ) {
                    this.options.onUpdate( ...this.options.onUpdateParams );
                }
            } else {
                zenDiagnostics.warn( "Tween: Invalid options (options undefined)" );
            }
        }

        /**
         * Send the tween completion signal and destroy the tween, unless it is configured to persist.
         */
        private concludeTween(): void {
            if ( !this.options.persist ) {
                this.destroy();
            } else {
                this._paused = true;
                this.callOnCompleteCallback();
            }
        }

        /**
         * Runs the complete callback if one exists.
         */
        private callOnCompleteCallback(): void {
            this.options.onComplete?.( ...this.options.onCompleteParams );

            // Post the potential completion messages.
            if ( this.options.messagesOnComplete !== undefined ) {
                Zen.Message.postPackages( this.options.messagesOnComplete, this );
            }
        }

        /**
         * Performs a loop while respecting the max iteration count if one was configured, instead concluding the tween if it's reached
         * max iterations (this destroys the tween unless the instance is configured to persist).
         */
        private attemptLoop(): void {
            ++this._numLoopsCompleted;
            if ( this.options.maximumLoops > 0 && this._numLoopsCompleted >= this.options.maximumLoops ) {
                this.concludeTween();
            } else {
                this.seek( 0 );
                this.reversed = false;
                this._currentDelay = this.options.loopDelay;

                // Call our loop callback if we have one
                this.options.onLoop?.( ...this.options.onLoopParams );

                // Post the potential loop messages.
                if ( this.options.messagesOnLoop !== undefined ) {
                    Zen.Message.postPackages( this.options.messagesOnLoop, this );
                }
            }
        }

        /**
         * Takes a dictionary of target values (which could be either a 'to' or 'from' object for a new tween) and gets the real target value for the
         * specified field within the objectToTween while supporting both defaulting to the current value and relative values via strings.
         * @param objectToTween The object whose fields are being tweened.
         * @param targetFields A mapping of a field to be tweened to a value (be it the field's starting or ending value).
         * @param field The name of the field to retrieve a final value target for.
         * @returns The actual number that should be tweened from/to for this field.
         */
        private getActualTargetValue( objectToTween: object, targetFields: TweenTargets, field: string ): number {

            // The field might not even exist in the targets dictionary given the flexibility of defining a tween.
            if ( Utilities.exists( targetFields ) && targetFields[field] !== undefined ) {

                const givenTargetValue = targetFields[field];
                const isRotationField = field.indexOf( "rotation" ) !== -1;

                // If values are given as a string, we interpret them as being relative to the current value.
                if ( typeof givenTargetValue === "string" ) {
                    const currentValue = ObjectUtilities.getDeep( objectToTween, field );
                    let parsedTargetValue = parseFloat( givenTargetValue );
                    if ( isRotationField ) {
                        parsedTargetValue = NumberUtilities.degToRad( parsedTargetValue );
                    }
                    return currentValue + parsedTargetValue;
                } else {
                    return isRotationField ? NumberUtilities.degToRad( givenTargetValue ) : givenTargetValue;
                }
            } else {

                // If the field doesn't exist in the target fields, use the current value of that field from the object.
                // This lets use default to the current value when a field is unspecified in certain cases (e.g. it's in
                // the "to" but not the "from", so the "from" value defaults to the current value).
                return ObjectUtilities.getDeep( objectToTween, field );
            }
        }

        /**
         * Builds out the tween entries from the starting and target values.
         */
        private buildEntries(): void {

            // Bail if entries are already built or this is called before the required from/to fields are loaded in.
            if ( this._hasBuiltEntries || this._from === undefined && this._to === undefined ) {
                return;
            }

            // Handle hooking up to any passed device overrides.
            if (
                Utilities.exists( this._deviceOverrides ) &&
                Zen.DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE
            ) {
                this.handleDeviceOverride( DeviceCapabilities.getDeviceInformation().orientation );

                if ( !BrowserManager.ORIENTATION_CHANGED_SIGNAL.isListening( this ) ) {
                    BrowserManager.ORIENTATION_CHANGED_SIGNAL.registerListener( this, this.handleDeviceOverride.bind( this ) );
                }
            }

            const flattenedFrom = ObjectUtilities.flatten( this._from );
            const flattenedTo = ObjectUtilities.flatten( this._to );

            // Get a list of ALL fields that are being tweened regardless of if they were specified in from or to (or both)
            const fieldsToTween: string[] = [
                ...Object.keys( flattenedFrom ),
                ...Object.keys( flattenedTo ),
            ];

            for ( let field of fieldsToTween ) {

                // Get the proper starting and ending values. getActualTargetValue() respects the field not existing in the object (in which case
                // it uses the current value) or the value being a string (in which case it's relative to the current value).
                let fromValue: number = this.getActualTargetValue( this.targetObject, flattenedFrom, field );
                let toValue: number = this.getActualTargetValue( this.targetObject, flattenedTo, field );

                // Finally build the tween object representing the field's tween state.
                const newTweenEntry: ITweenEntry = { from: fromValue, to: toValue };
                this._tweenEntries[field] = newTweenEntry;
            }

            this._hasBuiltEntries = true;
        }
    }
}