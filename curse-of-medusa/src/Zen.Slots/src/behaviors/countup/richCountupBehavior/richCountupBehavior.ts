/// <reference path="../ICountupHandler.ts" />

module Zen.Slots {

    /**
     * The state of the count up. This is only local to this file
     */
    enum RichCountUpState {

        /** Count up is currently not active */
        INACTIVE = "INACTIVE",

        /** Count up is waiting to start */
        HOLDING = "HOLDING",

        /** Count up is actively running, has not reached maximum yet */
        COUNTING = "COUNTING",

        /** Count up is performing bounce */
        BOUNCE = "BOUNCE",

        /** Count up is performing linger after bounce, before it disappears */
        LINGER = "LINGER"
    }

    /**
     * Performs a tween-based count-up on an attached text component with additional configuration options for tiers
     * which send messages and affect count-up behavior as they are dynamically hit during the count-up.
     */
    export class RichCountupBehavior extends BaseBehavior {

        /**
         * The key under which the rich countup behavior's custom countup interpolator is registered within the Zen
         * interpolator map.
         */
        public static readonly CUSTOM_COUNTUP_INTERPOLATOR: string = "CUSTOM_COUNTUP";

        /**
         * Message to register a new countup handler
         */
        public static readonly MESSAGE_REGISTER_HANDLER_PREFIX: string = "RichCountUp:RegisterHandler:";

        // Constants used for the custom interpolator if it's used.
        private static _asymptoteRatio: number = 1.0765;
        private static _timeRatio: number = 2.6458;

        /**
         * A dictionary of asset dependency strings to a boolean representing whether they were loaded when the count up last started.
         * If the asset dependencies of a tier weren't loaded on count up start, its messages won't be sent.
         */
        protected _loadedAssetDependenciesCache: Dictionary<boolean> = {};

        /**
         * List of text components this behavior affects.
         */
        protected _textComponents: BaseTextComponent[];

        /**
         * The names of the configured text components not yet attached to this behavior.
         */
        protected _unattachedComponentNames: string[] = [];

        /**
         * Config for the tween that performs the gradualy countup.
         */
        protected _tweenConfig: TweenConfig;

        /**
         * List of tweens created to handle scaling based on the text scale configuration and countup parameters.
         */
        protected _scaleTweens: Tween[] = [];

        /**
         * List of tweens created to handle bouncing based on the text bounce configurations and countup parameters.
         */
        protected _bounceTweens: Tween[] = [];

        /**
         * Shallow copy of the tiers from configuration.
         */
        protected _tiers: RichCountupTierConfig[] = [];

        /**
         * Bet to use for all win multiple calcuations throughout the countup.
         */
        protected _activeBet: number = 0.00;

        /**
         * Value to begin the countup from.  If not provided by the trigger then the previous start value is inherited.
         */
        protected _startingValue: number = 0;

        /**
         * TRUE if the win presentation is "reduced", as per UKGC regulatory requirements (when win <= bet).
         *
         * "Reduced" means:
         *    1) No count-up
         *    2) No particles
         *    3) No scale up or bounce of win amount
         */
        protected _isReducedPresentation: boolean = false;

        /**
         * Determines the current cap on the countup rate. This can change dynamically as tiers change.
         */
        protected _minCountupRate: number;

        /**
         * Determines the current cap on the countup rate. This can change dynamically as tiers change.
         */
        protected _maxCountupRate: number;

        /**
         * The current state of the countup behavior.
         */
        protected _state: string = RichCountUpState.INACTIVE;

        /**
         * Fields used to control the optional hold time at the beginning of the countup.
         */
        protected _remainingHoldTime: number = 0.0;

        /**
         * Fields used to control the linger time at the end of the countup.
         */
        protected _remainingLingerTime: number;

        /**
         * Set TRUE on an interrupt and jumps the count up to the end value and completes the rest of the presentation.
         */
        protected _interrupted: boolean = false;

        /**
         * Reference to the current tier being counted through
         */
        protected _currentTier: RichCountupTierConfig;

        /**
         * Reference to the next one that will be hit.
         */
        protected _nextTier: RichCountupTierConfig;

        /**
         * Flag to track when the countup rate still needs to be applied for a new tier.
         */
        protected _hasRecalculatedForCurrentTier: boolean = false;

        /**
         * Prevents sending the end messages more than once.
         */
        protected _sendEndMessages: boolean;

        /**
         * Controls if hold and linger delays are counting down or paused.
         */
        protected _timersPaused: boolean = false;

        /**
         * Information about the current countup being displayed.
         */
        protected _currentCountupData: IRichCountupParcel;

        /**
         * Dynamically determined tiers, based on configuration and countup parameters, which cover
         * equal ranges of the overall countup.  Note this evenly distributes over the value and not
         * over time.  Also note that the properties of RichCountupTierConfig actually applicable for
         * these is very limited.
         */
        protected _evenlyDistributedTiers: RichCountupTierConfig[] = [];

        /**
         * Countup value at which to next evenly distributed tier becomes active.
         */
        protected _nextTargetDistributedAmount: number;

        /**
         * Amount that each evenly distributed tier occupies in the countup.
         */
        protected _evenlyDistributeThreshold: number;

        /**
         * List of external entities which have registered to be notified of countup updates by this rich countup behavior.
         */
        protected _valueHandlers: ICountupHandler[];

        /**
         * Casted config instance.
         */
        protected _config: RichCountupBehaviorConfig;

        /**
         * Final value of countup.
         */
        protected _totalWin: number = 0.00;

        /**
         * The tween for the countup value
         */
        protected _tween: Tween;

        /**
         * The current value of the countup being displayed on the owning text component.
         */
        public currentCountupValue: number = 0;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: RichCountupBehaviorConfig ) {
            super( config );
            this._config = config;
            this._tiers = config.tiers.slice();
            this._tweenConfig = new Zen.TweenConfig( config.tweenConfig );

            this.subscribe( RichCountupBehavior.MESSAGE_REGISTER_HANDLER_PREFIX + this.name, this.onRegisterHandler.bind( this ) );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this._textComponents = undefined;
            this._config = undefined;
            this._tweenConfig = undefined;

            this._evenlyDistributedTiers.length = 0;

            this._currentTier = undefined;
            this._nextTier = undefined;
            this._currentCountupData = undefined;

            this._valueHandlers = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );

            // Attach the text component(s) we'll control for counting.
            if ( Utilities.existsAny( this._config.textComponents ) ) {
                this._textComponents = [];

                this.attachTextComponents( this._config.textComponents );
            } else {

                // Validate that the owner is a text component.
                if ( this.owner instanceof BaseTextComponent ) {
                    this._textComponents = [this.owner as BaseTextComponent];
                    if ( this._config.componentTextScale["owner"] !== undefined ) {
                        this._config.componentTextScale[this.owner.name] = this._config.componentTextScale["owner"];
                        delete this._config.componentTextScale["owner"];
                    }
                } else {
                    throw new Error( "RichCountupComponent: (" + this.name + ") may only be attached to a text component" );
                }
            }
            if ( ( this._textComponents === undefined ) || ( this._textComponents.length === 0 ) ) {
                throw new Error( "RichCountupComponent: (" + this.name + ") must be attached to at least one text component" );
            }

            // Trigger the countup to begin when the triggerCode message is received.
            this.subscribe( this._config.triggerCode, this.trigger.bind( this ) );

            // Interrupt the countup on the configured interrupt message and just play liner/bounce.
            if ( this._config.interruptCodes !== undefined ) {
                for ( let messageCode of this._config.interruptCodes ) {
                    this.subscribe( messageCode, this.onInterrupt.bind( this ) );
                }
            }

            // Subscribe to the linger skip messages if any were configured.
            if ( this._config.lingerSkipMessageMap !== undefined ) {
                for ( const messageCode of Object.keys( this._config.lingerSkipMessageMap ) ) {
                    this.subscribe( messageCode, this.onLingerTimeSkip.bind( this ) );
                }
            }

            if ( this._config.timerPauseCodes !== undefined ) {
                for ( const messageCode of this._config.timerPauseCodes ) {
                    this.subscribe( messageCode, this.onTimerPause.bind( this ) );
                }
            }
            if ( this._config.timerResumeCodes !== undefined ) {
                for ( const messageCode of this._config.timerResumeCodes ) {
                    this.subscribe( messageCode, this.onTimerResume.bind( this ) );
                }
            }
        }

        /**
         * Triggers the behavior of this component. (sets the isEmitting value of this object's owner)
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: IMessage ): boolean {
            const startupParameters = userData.parcel as IRichCountupStartData;

            // Validate
            if ( !startupParameters.activeBet || !startupParameters.totalWin ) {
                throw new Error( "RichCountupBehavior triggered with invalid data. The triggering message's parcel " + "must be an IRichCountupParcel." );
            }
            if ( startupParameters.activeBet <= 0.00 || startupParameters.totalWin <= 0.00 ) {
                throw new Error( "RichCountupBehavior: You must supply an object in the trigger method with a data" +
                    "shape containing both a positive activeBet value and a positive totalWin value" );
            }
            if ( startupParameters.totalWin < Number( startupParameters.activeBet ) * this._tiers[0].multipleThreshold.getValue() ) {
                throw new Error( "RichCountupBehavior: Attempt to start a countup without a sufficient " +
                    "totalWin amount to trigger the first tier - unacceptable" );
            }

            this.startNewCountup( startupParameters );
            return true;
        }

        /**
         * Updates the bitmap text component it is attached to the new countup value if the countup is currently active.
         * @param delta: number the delta time in seconds
         */
        public update( delta: number ): void {
            switch ( this._state ) {
                case RichCountUpState.INACTIVE:
                    return;

                case RichCountUpState.COUNTING:
                    this.doCountingStep( delta );
                    break;
                case RichCountUpState.HOLDING:
                    this.doHoldStep( delta );
                    break;
                case RichCountUpState.BOUNCE:
                    break;
                case RichCountUpState.LINGER:
                    this.doLingerStep( delta );
                    break;
            }

            if ( this._state === RichCountUpState.INACTIVE ) {
                this.sendEndMessages();
                this.complete();
            }
        }

        /**
         * Interrupts countup causing it to jump to the end of the countup and do the linger.
         * @param msg {IMessage}
         * @param msg.parcel.skipRemainingPresentation {boolean} - when true snap to the final position without showing any additional presentation elements
         */
        public onInterrupt( msg?: IMessage ): boolean {

            if ( this._state === RichCountUpState.INACTIVE ) {
                return true;
            }

            this._interrupted = true;

            // INTERRUPTING LINGER: The count up has finished, waiting a moment before bouncing.
            // Check this first since it could be triggered on the same frame as interrupting the counting
            // phase, which causes issues.
            if ( this._state === RichCountUpState.LINGER ) {

                // Lingering is not required after an interrupt, jump directly to end of linger
                if ( this._config.allowLingerInterrupt ) {
                    this._remainingLingerTime = undefined;
                    this._state = RichCountUpState.INACTIVE;

                    // Post the linger messages, meaning that linger is complete.
                    this.postCountupMessages( this._config.lingerCompleteMessages );
                } else {
                    // Always boot out on interrupt to avoid the check below. This will prevent the endMessage
                    // from being sent *twice* if the interrupt happens during the linger state.
                    return true;
                }
            }

            // INTERRUPTING HOLD: Count up has not yet started, but has been triggered
            if ( this._state === RichCountUpState.HOLDING ) {

                // Eat up the remaining hold time, transition into countup and recall interrupt
                this.onHoldComplete();
            }

            // INTERRUPTING COUNT UP:  Currently counting up and scaling up text component
            if ( this._state === RichCountUpState.COUNTING ) {

                // Jump to the end point of the tweens
                if ( this._tween !== undefined ) {
                    this._tween.seek( 1 );
                    if ( this._tween !== undefined ) {
                        this._tween.destroy();
                        this._tween = undefined;
                    }
                }
                if ( this._scaleTweens !== undefined ) {
                    for ( let tween of this._scaleTweens ) {
                        tween.seek( 1 );
                        tween.destroy();
                    }
                    this._scaleTweens.length = 0;
                }

                // If we hadn't yet hit the highest tier before interruption, attempt to post that tier's interrupt messages.
                if (
                    this._currentCountupData.highestTier !== undefined &&
                    this._currentTier !== this._currentCountupData.highestTier
                ) {
                    this.postTierMessage( this._currentCountupData.highestTier );
                }
            }

            // INTERRUPTING BOUNCE: The count up has finished, now running a bounce sequence into final scale
            if ( this._state === RichCountUpState.BOUNCE ) {

                // Halt tween, finish current bounce
                if ( this._bounceTweens !== undefined ) {
                    for ( let tween of this._bounceTweens ) {
                        tween.seek( 0 );
                        tween.destroy();
                    }
                    this._bounceTweens.length = 0;
                }

                for ( let owner of this._textComponents ) {
                    const scaleConfig = this._config.componentTextScale[owner.name];
                    this.doBounce( owner, scaleConfig, 0 );
                }
            }

            if ( this._state === RichCountUpState.INACTIVE ) {
                this.complete();
            }

            return true;
        }

        /**
         * A custom logarithmic interpolator for countups to quickly count upwards and fade slowly into the final value.
         * @param minimum The minimum value of the interpolation.
         * @param maximum The maximum value of the interpolation.
         * @param t The current time within the interpolation normalized from 0 to 1.
         */
        public static customCountupInterpolator( minimum: number, maximum: number, t: number ): number {
            const logPower = -t * RichCountupBehavior._timeRatio;
            const logResult = 1 - Math.exp( logPower );
            const val = minimum + ( maximum * RichCountupBehavior._asymptoteRatio * logResult );
            return ( val < maximum ) ? val : maximum;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new RichCountupBehavior( this._config as RichCountupBehaviorConfig );
        }

        /**
         * Determine if this behavior is counting or not.
         * true if this behavior is in the counting state
         * false otherwise
         */
        public isCounting(): boolean {
            return ( this._state === RichCountUpState.COUNTING );
        }

        /**
         * Starts a new countup with the provided countup parameters.
         * @param parameters The parameters determining how the values of the new countup.
         */
        protected startNewCountup( parameters: IRichCountupStartData ): void {
            // zenDiagnostics.log( "Starting new rich countup (" + this.name + ") with parameters:", parameters );

            // Ensure we have all configured text components attached
            if ( this._unattachedComponentNames.length > 0 ) {
                this.attachTextComponents( this._unattachedComponentNames );
            }

            this.determineLoadedAssetDependencies();

            // Reset the variables from the previous countup.
            if ( this._tween !== undefined ) {
                this._tween.destroy();
            }
            if ( this._scaleTweens !== undefined ) {
                for ( let tween of this._scaleTweens ) {
                    tween.destroy();
                }
                this._scaleTweens.length = 0;
            }
            this._remainingLingerTime = undefined;
            this._remainingHoldTime = undefined;
            this._sendEndMessages = false;
            this._timersPaused = false;
            this._isReducedPresentation = false;

            // Use the starting value if one was provided
            if ( Utilities.exists( parameters.startingValue ) ) {
                this._startingValue = parameters.startingValue;
            }

            this._evenlyDistributedTiers.length = 0;
            this._evenlyDistributeThreshold = 0;
            this._nextTargetDistributedAmount = 0;

            // Reset progression flags
            this._interrupted = false;

            this._activeBet = parameters.activeBet;

            // Remove the starting value from the total so that count up events are relative to this round's winnings (added back in before showing value)
            this._totalWin = ( parameters.totalWin - this._startingValue );
            if ( this._totalWin < 0 ) {
                throw new Error( "RichCountupComponent: (" + this.name + ") tried to count up from "
                    + parameters.startingValue + " to " + parameters.totalWin + "." );
            }

            for ( let tier of this._config.evenlyDistributedTiers ) {
                if ( this._totalWin >= this._activeBet * tier.multipleThreshold.getValue() ) {
                    this._evenlyDistributedTiers.push( tier );
                }
            }

            if ( this._evenlyDistributedTiers.length > 0 ) {
                this._evenlyDistributeThreshold = this._totalWin / this._evenlyDistributedTiers.length;
            }

            this.currentCountupValue = 0;

            this._currentTier = this._nextTier = undefined;
            this._hasRecalculatedForCurrentTier = false;

            this.calculateCountupData( parameters );
            this._nextTier = this._tiers[0];

            // Set up a new tween for this current countup and remove old ones for the owner.
            if ( this._remainingHoldTime === undefined ) {
                this.setComponentText( "" );
                this.startCountupTweens();
            } else {
                this.postCountupMessages( this._config.holdMessages );
                this._state = RichCountUpState.HOLDING;
            }

            // Updates the countup rate based on the current countup tier and win data.
            this._minCountupRate = this._config.minCountupRate.getValue();
            this._maxCountupRate = this._config.maxCountupRate.getValue();
            this.updateCountupRate();

            Zen.DataManager.setValue<boolean>( WinPresentationData.COUNT_UP_ACTIVE, true );
        }

        /**
         * Setup initial countup.  ( for rich countup this is the
         * only tween. Can be overridden in subclasses to change the countup
         * behavior )
         */
        protected configureInitialCountUpTween(): void {
            const duration = this.getCountupDuration();
            this.setupCountupTween( 0, this._totalWin, duration, this.updateOwningText.bind( this ), this.transitionToLinger.bind( this ) );
        }

        /**
         * Setup a countup tween
         * @param from Value to start at
         * @param to  Value to finish at
         * @param duration Duration, in seconds, for the tween.  Note that the timeScale is adjusted over the course of the countup.
         * @param updateCallback callback when the count changes
         * @param completeCallback callback when count completes.
         */
        protected setupCountupTween( from: number, to: number, duration: number, updateCallback: Function, completeCallback: Function ): void {

            // Create the tween for tweening the actual text value.
            this._tweenConfig.duration = duration;
            this._tweenConfig.from.currentCountupValue = from;
            this._tweenConfig.to.currentCountupValue = to;
            this._tween = Tween.fromJson( this, this._tweenConfig )
                .onUpdate( updateCallback )
                .onComplete( completeCallback );

            // Configure the tweens for all attached text components.
            for ( let owner of this._textComponents ) {
                const scaleConfig = this._config.componentTextScale[owner.name];

                // Create the tween for the text scale if one was defined.
                if (
                    ( scaleConfig !== undefined ) &&
                    ( scaleConfig.startingScale !== undefined ) &&
                    ( scaleConfig.multipleForMaxScale !== undefined )
                ) {
                    const startScale = scaleConfig.startingScale;
                    const endScale = scaleConfig.endingScale;
                    const scaleChange = endScale - startScale;

                    // Get the multiple that was hit and use it to determine the scale to scale the text up to times the baseline Max.
                    const multiple = this._currentCountupData.totalWin / this._currentCountupData.activeBet;
                    const targetScale = startScale + ( ( multiple / scaleConfig.multipleForMaxScale ) * scaleChange );
                    const bestTargetScale = Math.min( scaleConfig.endingScale, targetScale );

                    // Configure the tween for this count-up.
                    scaleConfig.tween.duration = Math.min( this._tweenConfig.duration, scaleConfig.multipleForMaxScale );
                    scaleConfig.tween.from = {
                        "transform.scale.x": scaleConfig.startingScale,
                        "transform.scale.y": scaleConfig.startingScale,
                    };
                    scaleConfig.tween.to = {
                        "transform.scale.x": bestTargetScale,
                        "transform.scale.y": bestTargetScale,
                    };

                    this._scaleTweens.push( Tween.fromJson( owner, scaleConfig.tween ) );
                    this._currentCountupData.textScaleDuration = scaleConfig.tween.duration;
                }
            }
        }

        /**
         * Updates the text value of the owning text component based on the current countup value.
         */
        protected updateOwningText(): void {

            // Account for configured random offset settings.
            const randomOffsetScalar = Math.min( this.currentCountupValue / this._config.maxRandomValueOffsetWinAmount, 1 );
            const randomOffsetValue = ( Math.random() * this._config.maxRandomValueOffset ) * randomOffsetScalar;

            let valueToDisplay = ( this.currentCountupValue + this._startingValue ) + randomOffsetValue;
            valueToDisplay = Math.floor( Zen.NumberUtilities.clamp( valueToDisplay, 0, this._currentCountupData.totalWin ) );

            // Add back in the starting value so it visually counts up from from that value.
            this.setCountUpTextValue( valueToDisplay );
        }

        /**
         * Called when the tween completes, transitioning to the lingering state.
         */
        protected transitionToLinger(): void {
            this._remainingLingerTime = undefined;
            const highestTier = this._currentCountupData.highestTier;
            const highestTierAssetsAreLoaded = this.tierAssetsAreLoaded( highestTier );

            // If interrupted, find the appropriate interrupt time to use.
            if ( this._interrupted ) {

                // If the highest tier hit had its assets loaded and had a tier-specific interrupt linger time, use that.
                // Otherwise default to the config's global interrupt linger time. Note that this may be undefined too.
                if ( highestTierAssetsAreLoaded && ( highestTier?.interruptLingerTime !== undefined ) ) {
                    this._remainingLingerTime = highestTier.interruptLingerTime.getValue();
                } else {
                    this._remainingLingerTime = this._config.interruptLingerTime.getValue();
                }
            }

            /**
             * If we were unable to find an appropriate linger time, try to use a default one.
             * Use the best tier's linger time if it provided such an override, otherwise falling back to the defaultLingerTime.
             * The defaultLingerTime is the only one that has a default value, so we're guaranteed that it will exist as a failsafe.
             */
            if ( this._remainingLingerTime === undefined ) {
                this._remainingLingerTime = ( highestTier?.lingerTime?.getValue() ?? this._config.defaultLingerTime.getValue() );
            }

            this.transitionToBounce();
            this.sendEndMessages();

            if ( this._state === RichCountUpState.BOUNCE ) {
                this.postCountupMessages( this._config.bounceCompleteMessages );
            }

            // Post the counting complete messages for the highest tier if applicable.
            if ( highestTier?.countingCompleteMessages !== undefined && highestTierAssetsAreLoaded ) {
                Zen.Message.postPackages( highestTier.countingCompleteMessages );
            }

            this._state = RichCountUpState.LINGER;
            this._tween = undefined;

            if ( this._scaleTweens !== undefined ) {
                for ( let tween of this._scaleTweens ) {
                    tween.destroy();
                }
                this._scaleTweens.length = 0;
            }

            // Snap to final scale
            for ( let owner of this._textComponents ) {
                const scaleConfig = this._config.componentTextScale[owner.name];
                if (
                    ( scaleConfig !== undefined ) &&
                    ( scaleConfig.afterBounceScale !== undefined )
                ) {
                    for ( let comp of this._textComponents ) {
                        comp.displayObject.transform.scale.x = scaleConfig.afterBounceScale;
                        comp.displayObject.transform.scale.y = scaleConfig.afterBounceScale;
                    }
                }
            }
        }

        /**
         * Calculates what the current countup rate should be based on the current win data and tier.
         */
        protected updateCountupRate(): void {
            if ( this._tween !== undefined ) {

                // Calculate what % of the way from lowest to highest tier our win amount multiple is.
                const winMultiple = this._totalWin / this._activeBet;
                let highestMultiple = this._tiers[this._tiers.length - 1].multipleThreshold.getValue();

                // Find the highest tier ahead of us which doesn't modify the count-up rate and use it as the highest multiple for our current range.
                let currentTierIndex = 0;
                let tierCount = this._tiers.length;
                if ( this._currentTier !== undefined ) {
                    currentTierIndex = this._tiers.indexOf( this._currentTier );
                }

                for ( let i = currentTierIndex; i < tierCount; ++i ) {
                    if ( this._tiers[i].minCountupRate === undefined && this._tiers[i].maxCountupRate === undefined ) {
                        continue;
                    } else if ( !this._tiers[i].isVirtual ) {
                        highestMultiple = this._tiers[i].multipleThreshold.getValue();
                        break;
                    }
                }

                const multipleRatio = NumberUtilities.clamp( winMultiple / highestMultiple, 0, 1 );

                // The countup rate should be the same % of the way between the min and max configured rates.
                const countupRange = this._maxCountupRate - this._minCountupRate;
                const countupRate = this._minCountupRate + ( countupRange * multipleRatio );
                this._tween.options.timeScale = countupRate;
                if ( this._scaleTweens !== undefined ) {
                    for ( let tween of this._scaleTweens ) {
                        tween.options.timeScale = countupRate;
                    }
                }
                this._hasRecalculatedForCurrentTier = true;
            }
        }

        /**
         * Attempts to attach all text components with the given names.
         * Any component which cannot be attached will be added to a list to attempt again the next time a countup is started.
         * @param componentNames The names of the components to attach.
         */
        protected attachTextComponents( componentNames: string[] ): void {
            for ( let componentName of componentNames ) {
                let namedComponents = Zen.Entities.names[componentName];
                if ( Utilities.existsAny( namedComponents ) ) {

                    // Loop through all components and attach them if they're text components.
                    for ( let component of namedComponents ) {
                        if ( component instanceof BaseTextComponent ) {
                            this._textComponents.push( component as BaseTextComponent );
                        } else {
                            throw new Error( "RichCountupComponent: (" + this.name + ") may only be attached to a text component" );
                        }
                    }

                    // If this name was in the unattached name list, it's now attached and we can remove it.
                    let nameIndex: number = this._unattachedComponentNames.indexOf( componentName );
                    if ( nameIndex !== -1 ) {
                        this._unattachedComponentNames.splice( nameIndex, 1 );
                    }
                } else {

                    // If we couldn't find it, it either hasn't loaded or doesn't exist, so store it to try again later.
                    if ( this._unattachedComponentNames.indexOf( componentName ) === -1 ) {
                        this._unattachedComponentNames.push( componentName );
                    }
                }
            }
        }

        /**
         * Iterates through the tiers, finds all asset dependencies and determines if they're currently loaded.
         * This is called on count up start to determine if a tier's messages should be sent for this run of the count up.
         */
        protected determineLoadedAssetDependencies(): void {

            // Clear the cache entirely on each run.
            this._loadedAssetDependenciesCache = {};
            for ( const tier of this._tiers ) {
                if ( !Utilities.exists( tier.assetDependencies ) ) {
                    continue;
                }

                for ( const dependency of tier.assetDependencies ) {

                    // Skip dependencies whose load status has already been determined in this run.
                    // It's really common to have the same dependency repeated on multiple tiers, e.g. for big win.
                    if ( this._loadedAssetDependenciesCache[dependency] !== undefined ) {
                        continue;
                    }

                    // The dependencies can be either a set or an individual asset, so consider it acceptable if one
                    // of either with the given dependency name are loaded.
                    this._loadedAssetDependenciesCache[dependency] = (
                        AssetManager.isAssetLoaded( dependency ) || AssetManager.isAssetSetLoaded( dependency )
                    );
                }
            }
        }

        /**
         * Evaluate the current countup value to adjust countup rates and post tier messages.
         */
        protected doCountingStep( delta: number ): void {
            // Recalculate the countup rate when a tier is hit WITHOUT accounting for early start factor.
            if ( this._currentTier !== undefined ) {

                if ( this._evenlyDistributedTiers !== undefined &&
                    this._evenlyDistributedTiers.length > 0 ) {

                    if ( this._nextTargetDistributedAmount === 0 || this.currentCountupValue >= this._nextTargetDistributedAmount ) {
                        const tier: RichCountupTierConfig = this._evenlyDistributedTiers.shift();
                        this.postTierMessage( tier );
                        this._nextTargetDistributedAmount += this._evenlyDistributeThreshold;
                    }
                }

                const currentTierTarget = this._activeBet * this._currentTier.multipleThreshold.getValue();
                if ( this.currentCountupValue >= currentTierTarget && !this._hasRecalculatedForCurrentTier &&
                    ( this._currentTier.minCountupRate !== undefined || this._currentTier.maxCountupRate !== undefined ) ) {
                    this.updateCountupRate();
                }
            }

            // Determine when new tiers are hit to post their messages.
            if ( this._currentTier !== this._tiers.slice( -1 )[0] && this._tween ) {

                let earlyStartAmount;
                if ( this._nextTier !== undefined && this._nextTier.earlyStartFactor !== undefined ) {
                    earlyStartAmount = this._activeBet * ( this._nextTier.earlyStartFactor * this._tween.options.timeScale );
                } else {
                    earlyStartAmount = this._activeBet * ( this._config.earlyStartFactor * this._tween.options.timeScale );
                }
                const nextTierTarget = this._activeBet * this._nextTier.multipleThreshold.getValue();

                // Jump to the next tier if we've surpassed the calculated target tier jump value.
                if ( this.currentCountupValue >= ( nextTierTarget - earlyStartAmount )
                    && this._totalWin >= nextTierTarget ) {

                    // Update the countup rate to match the new tier.
                    // This IS intentionally after the tier is incremented.
                    if ( this._nextTier.minCountupRate !== undefined ) {
                        this._minCountupRate = this._nextTier.minCountupRate;
                    }
                    if ( this._nextTier.maxCountupRate !== undefined ) {
                        this._maxCountupRate = this._nextTier.maxCountupRate;
                    }

                    this._hasRecalculatedForCurrentTier = false;
                    this._currentTier = this._nextTier;
                    const tierIndex = this._tiers.indexOf( this._currentTier );
                    if ( tierIndex < this._tiers.length - 1 ) {
                        this._nextTier = this._tiers[tierIndex + 1];
                    } else {
                        this._nextTier = undefined;
                    }

                    // Post the tier message if it's not the first tier or the previous one.
                    if ( this._currentTier !== undefined ) {
                        if ( this._currentTier.lingerTime !== undefined ) {
                            this._remainingLingerTime = this._currentTier.lingerTime.getValue();
                        }
                        this.postTierMessage( this._currentTier );
                    }
                }
            }
        }

        /**
         * Sets the text on all components in the list.
         * @param text The text to set.
         */
        protected setComponentText( text: string ): void {
            for ( let component of this._textComponents ) {
                component.text = text;
            }
        }

        /**
         * Formats and sets the value in the count up, calling any handlers that may exist
         * @param value The value to display
         */
        protected setCountUpTextValue( value: number ): void {
            this.setComponentText( Zen.CurrencyManager.formatCurrency( value, false ) );
            if ( this._valueHandlers !== undefined ) {
                for ( let handler of this._valueHandlers ) {
                    handler.updateValue( value );
                }
            }
        }

        /**
         * Creates the countup tweens, applies them to the owner, and sends the starting message for the countup.
         */
        protected startCountupTweens(): void {
            this.setComponentText( Zen.CurrencyManager.formatCurrency( 0, false ) );

            this._state = RichCountUpState.COUNTING;

            this.configureInitialCountUpTween();

            this.postCountupMessages( this._config.startMessages );

            if (
                this._currentCountupData.highestTier?.messagesOnStart !== undefined &&
                this.tierAssetsAreLoaded( this._currentCountupData.highestTier )
            ) {
                this.postCountupMessages( this._currentCountupData.highestTier.messagesOnStart );
            }
        }

        /**
         * Performs one update step of the linger while in the lingering phase of the countup.
         * @param delta The amount of time to progress the linger by.
         */
        protected doLingerStep( delta: number ): void {
            if ( this._remainingLingerTime === undefined ) {
                this._remainingLingerTime = 0;
            } else if ( !this._timersPaused ) {
                this._remainingLingerTime -= delta;
            }

            if ( this._remainingLingerTime <= 0 ) {

                // Notify that linger is complete.
                this.postCountupMessages( this._config.lingerCompleteMessages );
                this._state = RichCountUpState.INACTIVE;
            }
        }

        /**
         * Called when the linger completes, transitioning to the bounce state.
         */
        protected transitionToBounce(): void {
            this.postCountupMessages( this._config.bounceMessages );

            this._state = RichCountUpState.BOUNCE;

            // Set up the ending bounce tween if one was configured.
            for ( let owner of this._textComponents ) {
                const scaleConfig = this._config.componentTextScale[owner.name];

                // If win is "restricted", do not bounce or any scaling effect
                if (
                    !this._isReducedPresentation &&
                    ( scaleConfig !== undefined ) &&
                    ( scaleConfig.endBounceScaleMultiplier !== undefined )
                ) {
                    if ( scaleConfig.bounceCount === undefined ) {
                        scaleConfig.bounceCount = 1;
                    }
                    if ( scaleConfig.endBounceDuration === undefined ) {
                        scaleConfig.endBounceDuration = 0.1;
                    }
                    if ( !Utilities.exists( scaleConfig.endingScale ) ) {
                        scaleConfig.endingScale = 1.0;
                    }

                    let bounceCount = this._interrupted ? scaleConfig.interruptBounceCount : scaleConfig.bounceCount;
                    this.doBounce( owner, scaleConfig, bounceCount );
                } else {
                    this.doBounce( owner, scaleConfig, 0 );
                }
            }
        }

        /**
         * Do bounce tween
         * @param numBounces {number} - number of bounces left
         * @param lastBounce { bool } - Defaults to false, true when coing down from final bounce into final scale
         */
        protected doBounce( owner: BaseTextComponent, scaleConfig: RichCountupScaleConfig, numBounces: number, lastBounce: boolean = false ): void {

            // Done bouncing
            if ( numBounces === 0 ) {

                // Post the bounce complete messages, meaning that linger is complete.
                this.postCountupMessages( this._config.bounceCompleteMessages );

                // Let onInterrupt handle transitioning into the linger if interrupted.
                if ( !this._interrupted ) {
                    this._state = RichCountUpState.LINGER;
                    this.doLingerStep( 0 );
                }
                return;
            }

            // Last bounce
            let bounceTween: Tween;
            if (
                ( scaleConfig !== undefined ) &&
                ( scaleConfig.afterBounceScale !== undefined ) &&
                ( numBounces === 1 )
            ) {
                // First half
                if ( !lastBounce ) {
                    bounceTween = Tween.to( owner, scaleConfig.endBounceDuration, {
                        "transform.scale.x": owner.displayObject.transform.scale.x * scaleConfig.endBounceScaleMultiplier,
                        "transform.scale.y": owner.displayObject.transform.scale.y * scaleConfig.endBounceScaleMultiplier,
                    } ).onComplete( this.doBounce.bind( this, owner, scaleConfig, numBounces, true ) );

                    // Second half
                } else {
                    bounceTween = Tween.to( owner, scaleConfig.endBounceDuration, {
                        "transform.scale.x": scaleConfig.afterBounceScale,
                        "transform.scale.y": scaleConfig.afterBounceScale,
                    } ).onComplete( this.doBounce.bind( this, owner, scaleConfig, numBounces - 1 ) );
                }
            } else if ( scaleConfig !== undefined ) {
                // Still bouncing
                bounceTween = Tween.to( owner, scaleConfig.endBounceDuration, {
                    "transform.scale.x": owner.displayObject.transform.scale.x * scaleConfig.endBounceScaleMultiplier,
                    "transform.scale.y": owner.displayObject.transform.scale.y * scaleConfig.endBounceScaleMultiplier,
                } ).bounce( true ).onComplete( this.doBounce.bind( this, owner, scaleConfig, numBounces - 1 ) );
            }

            if ( bounceTween !== undefined ) {
                bounceTween.seek( 0 );
                this._bounceTweens.push( bounceTween );
            }
        }

        /**
         * Runs when the presentation has completed or been skipped and ensures the final scaling is shown
         */
        protected complete(): void {

            for ( let owner of this._textComponents ) {
                const scaleConfig = this._config.componentTextScale[owner.name];
                // Snap to final scale
                if ( Utilities.exists( scaleConfig.afterBounceScale ) ) {
                    owner.displayObject.transform.scale.x = scaleConfig.afterBounceScale;
                    owner.displayObject.transform.scale.y = scaleConfig.afterBounceScale;
                }
            }

            this._state = RichCountUpState.INACTIVE;
            Zen.DataManager.setValue<boolean>( WinPresentationData.COUNT_UP_ACTIVE, false );

            this.sendEndMessages();

            // Post the linger messages for the highest tier if applicable.
            if (
                this._currentCountupData.highestTier?.lingerCompleteMessages !== undefined &&
                this.tierAssetsAreLoaded( this._currentCountupData.highestTier )
            ) {
                Zen.Message.postPackages( this._currentCountupData.highestTier.lingerCompleteMessages );
            }

            // Inform the game that rich count up has completed or was fully aborted with a skip
            if ( this._interrupted ) {
                Zen.Message.postPackages( this._config.skippedMessages );
            } else {
                Zen.Message.postPackages( this._config.completionMessages );
            }

            Zen.Message.postPriority( WinPresentationMessage.COUNT_UP_DONE );
        }

        /**
         * Triggered by messages configured in the config's optional lingerSkipMessageMap. Message codes are mapped to the new
         * linger time that the count-up should be set to if that code is received while lingering.
         * @param message The message which was received to modify the linger time.
         * @returns True if the message was handled, meaning we were lingering and the linger time was modified as a result.
         */
        protected onLingerTimeSkip( message: IMessage ): boolean {
            const skipToTime = this._config.lingerSkipMessageMap[message.code];
            if (
                ( skipToTime !== undefined ) &&
                ( this._state === RichCountUpState.LINGER ) &&
                ( this._remainingLingerTime > skipToTime )
            ) {
                this._remainingLingerTime = skipToTime;
                return true;
            } else {
                return false;
            }
        }

        /**
         * Sends the configured completion message.
         */
        protected postCountupMessages( messages: IMessagePackage[] ): void {
            Message.postPackages( messages, this._currentCountupData );
        }

        /**
         * Posts the message for the specified tier.
         * @param tier The tier whose message should be posted.
         */
        protected postTierMessage( tier: RichCountupTierConfig ): void {
            if ( !this.tierAssetsAreLoaded( tier ) ) {
                return;
            }

            if ( this._interrupted && Zen.Utilities.exists( tier.messagesOnHitViaInterrupt ) ) {
                Message.postPackages( tier.messagesOnHitViaInterrupt );
            } else {
                Message.postPackages( tier.messagesOnHit );
            }
        }

        /**
         * Checks if all assets are loaded for a count up tier (if it has any configured).
         * @param tier The count up tier whose assets should be checked.
         * @returns True if the tier has no asset dependencies remaining or if they're all loaded, false otherwise.
         */
        protected tierAssetsAreLoaded( tier: RichCountupTierConfig ): boolean {
            if ( tier?.assetDependencies === undefined ) {
                return true;

            } else {
                for ( const dependency of tier.assetDependencies ) {
                    if ( this._loadedAssetDependenciesCache[dependency] !== true ) {
                        return false;
                    }
                }
                tier.assetDependencies = undefined;
                return true;
            }
        }

        /**
         * Performs one update step of the countup hold while in the holding phase of the countup.
         * @param delta The amount of time to progress the hold by.
         */
        protected doHoldStep( delta: number ): void {
            if ( this._remainingHoldTime === undefined ) {
                this._remainingHoldTime = 0;
            } else if ( !this._timersPaused ) {
                this._remainingHoldTime -= delta;
            }

            if ( this._remainingHoldTime <= 0 ) {
                this.onHoldComplete();
            }
        }

        /**
         * Called when the initial hold is complete
         */
        protected onHoldComplete(): void {
            this._remainingHoldTime = undefined;
            this.setComponentText( "" );
            this._state = RichCountUpState.COUNTING;
            this.startCountupTweens();
            this.updateCountupRate();
        }

        /**
         * The default countup duration is just 1 multiple of the bet per second. This is affected by the countup rate
         * and is also clamped by the min and max duration in the config if they exist since both are optional.
         */
        protected getCountupDuration(): number {
            let duration = this._totalWin / this._activeBet;
            if ( this._config.minDuration !== undefined ) {
                duration = Math.max( duration, this._config.minDuration );
            }
            if ( this._config.maxDuration !== undefined ) {
                duration = Math.min( duration, this._config.maxDuration );
            }

            // Added for UKGC regulatory compliance; if wins are "restricted" and the win amount is <= the bet,
            // do not show count-up and do not do bounce
            if (
                this._isReducedPresentation ||
                (
                    Zen.DataManager.getValue<boolean>( Zen.Slots.RegulatoryData.ARE_WINS_RESTRICTED ) &&
                    ( ( this._totalWin / this._activeBet ) <= 1.0 )
                )
            ) {
                duration = 0;
                this._isReducedPresentation = true;
            }

            return duration;
        }

        /**
         * Given the parameters for starting a countup, calculates what the highest tier hit was and stores it.
         * @param config The config determining how the countup will be displayed.
         */
        protected calculateCountupData( config: IRichCountupStartData ): void {

            // Assign current hold time if one was provided in the config.
            if ( this._config.holdDuration !== undefined ) {
                this._remainingHoldTime = this._config.holdDuration;
            }

            // Determine the bet multiple and find the highest tier we hit.
            const multiple = this._totalWin / this._activeBet;
            let highestTierHit: RichCountupTierConfig;

            // Don't initialize to 0, so that if no highest tier is found, it will send undefined
            let highestTierIndex: number;
            for ( const tier of this._tiers ) {

                // Ensure the iterated tier was hit.
                if ( tier.multipleThreshold.getValue() <= multiple && !tier.isVirtual ) {

                    // If it's the first tier hit, it's the best immediately.
                    if ( highestTierHit === undefined ) {
                        highestTierIndex = 0;
                        highestTierHit = tier;
                        this._remainingHoldTime = tier.holdDuration;

                        // Otherwise, it must be better than the highest tier.
                    } else if ( tier.multipleThreshold.getValue() > highestTierHit.multipleThreshold.getValue() ) {
                        highestTierIndex++;
                        highestTierHit = tier;
                        this._remainingHoldTime = tier.holdDuration;
                    }
                }
            }

            // The data to send with the countup start messages.
            const countupData: IRichCountupParcel = {
                activeBet: config.activeBet,
                behaviorName: this.name,
                highestTier: highestTierHit,
                highestTierIndex,
                totalWin: config.totalWin
            };

            if ( highestTierHit !== undefined ) {
                countupData.highestTier = highestTierHit;
            }

            this._currentCountupData = countupData;
        }

        /**
         * Handler for when an external entity wants to be notified of countup updates from this rich countup behavior.
         */
        protected onRegisterHandler( msg: Zen.IMessage ): boolean {
            if ( Utilities.exists( msg.parcel ) ) {
                if ( this._valueHandlers === undefined ) {
                    this._valueHandlers = [];
                }
                this._valueHandlers.push( msg.parcel );
            }
            return true;
        }

        /**
         * Post configured end messages as long as they haven't already posted for the active countup.
         */
        protected sendEndMessages(): void {
            if ( !this._sendEndMessages ) {
                this._sendEndMessages = true;
                this.postCountupMessages( this._config.endMessages );
            }
        }

        /**
         * Handler for messages configured to pause the hold and linger countup delays.
         */
        protected onTimerPause( msg: IMessage ): boolean {
            this._timersPaused = true;
            return true;
        }

        /**
         * Handler for messages configured to resume the hold and linger countup delays.
         */
        protected onTimerResume( msg: IMessage ): boolean {
            if ( msg.parcel === true ) {
                switch ( this._state ) {
                    case RichCountUpState.HOLDING:
                        this._remainingHoldTime = 0;
                        break;
                    case RichCountUpState.LINGER:
                        this._remainingLingerTime = 0;
                        break;
                }
            }
            this._timersPaused = false;
            return true;
        }
    }

    Zen.Interpolate.InterpolateMap[RichCountupBehavior.CUSTOM_COUNTUP_INTERPOLATOR] =
        RichCountupBehavior.customCountupInterpolator;
}