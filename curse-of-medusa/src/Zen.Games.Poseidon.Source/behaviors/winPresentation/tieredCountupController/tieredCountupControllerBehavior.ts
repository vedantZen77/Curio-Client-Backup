module Game {

    /**
     * Controls the scale of the win amount displayed above the vis area.
     */
    export class TieredCountUpControllerBehavior extends Zen.TriggerOnMessageBehavior {

        private _currentTierIndex: number = -1;
        private _tierTweens: Zen.Tween[] = [];
        private _currentTierTween: Zen.Tween;
        private _interrupted: boolean = false;
        private _delayTimerName: string;

        /**
         * Casted config instance for local references.
         */
        protected _config: TieredCountUpControllerBehaviorConfig;

        /**
         * Casted owner reference.
         */
        public owner: Zen.GameObject;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: TieredCountUpControllerBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._config = undefined;
            if ( this._tierTweens !== undefined ) {
                this._tierTweens.length = 0;
                this._tierTweens = undefined;
            }
            this._currentTierTween = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary ): void {
            super.initialize( owner, components, behaviors );

            // Ensure we're attached to a game object.
            if ( !( owner instanceof Zen.GameObject ) ) {
                throw new Zen.InvalidAttachmentError( this, "GameObject" );
            }

            // Find the configured tween behaviors and attach them to the owner dynamically.
            if ( this._config.tierTweens !== undefined ) {
                for ( const tweenConfig of this._config.tierTweens ) {
                    const parsedTweenConfig = new Zen.TweenConfig( tweenConfig );
                    parsedTweenConfig.options.autoRun = false;
                    parsedTweenConfig.options.persist = true;
                    this._tierTweens.push( Zen.Tween.fromJson( this.owner, parsedTweenConfig ) );
                }
            }

            // Subscribe to the appropriate messages.
            this.subscribe( Zen.Slots.ReelMessage.SPIN_START, this.onSpinStart.bind( this ) );
            this.subscribe( Zen.Slots.WinPresentationMessage.COUNT_UP_START, this.onCountUpStart.bind( this ) );
            this.subscribe( Zen.Slots.WinPresentationMessage.COUNT_UP_COMPLETE, this.onCountUpComplete.bind( this ) );
            this.subscribe( Zen.Slots.WinPresentationMessage.COUNT_UP_DONE, this.onCountUpDone.bind( this ) );
            this.subscribeAll(
                [Zen.Slots.FinancialMessage.BET_CHANGED, Zen.Slots.BetMessages.BET_UPDATED],
                this.onBetChange.bind( this )
            );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new TieredCountUpControllerBehavior( this._config );
        }

        /**
         * Handle orientation changes. This should only be called from the root game entity as
         * it recursively iterates over children to ensure proper order
         * @param deviceOverride The overrides for mobile.
         */
        public handleDeviceOverride( deviceOverride: any ): void {
            super.handleDeviceOverride( deviceOverride );
            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );
            const countUpActive = Zen.DataManager.getValue( Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE );

            if ( countUpActive && orientationConfig !== undefined && this._currentTierTween !== undefined ) {
                this._currentTierTween.applyTriggerAction( Zen.TweenTriggerAction.START );
                this._currentTierTween.applyTriggerAction( Zen.TweenTriggerAction.SKIP );
            }
        }

        /**
         * Callback for a new countup starting, indicating we should attempt to trigger the appropriate
         * tier-based tween behavior.
         * @param message The message indicating that a count-up has begun.
         */
        private onCountUpStart( message: Zen.IMessage ): boolean {

            // Gather data.
            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
            const betSize: number = Zen.DataManager.getValue( Zen.Slots.BetData.BET_SIZE );
            const spinWinTier: number = ( spinResult.winAmount / betSize );
            this._interrupted = false;

            // Determine the highest of the configured tiers hit.
            let highestTierHit: number = -1;
            for ( const winTier of this._config.winTiers ) {
                if ( spinWinTier >= winTier && winTier > highestTierHit ) {
                    highestTierHit = winTier;
                }
            }

            // Bail out if we didn't hit any tiers.
            if ( highestTierHit < 0 ) {
                return false;
            }

            // Get the index of the highest hit tier.
            this._currentTierIndex = this._config.winTiers.indexOf( highestTierHit );

            // Post the tier's start messages.
            Zen.Message.postPackages( Zen.ArrayUtilities.getClampedElement( this._config.tierStartMessages, this._currentTierIndex ) );

            // Start the tier's tween if there are any configured.
            if ( this._config.tierTweens !== undefined ) {

                // Get the start delay and start the tween with respect to that delay.
                this._currentTierTween = Zen.ArrayUtilities.getClampedElement( this._tierTweens, this._currentTierIndex );
                const startDelay = Zen.ArrayUtilities.getClampedElement( this._config.tierTweenDelays, this._currentTierIndex );
                if ( !Zen.Utilities.exists( startDelay ) ) {
                    this.startCurrentTween();
                } else {
                    this._delayTimerName = Zen.TimerManager.startUniqueTimer(
                        `${this.name}:DelayTimer`,
                        startDelay,
                        this.startCurrentTween.bind( this )
                    );
                }
            } else {
                this.owner.alpha = 1;
            }

            return true;
        }

        /**
         * Callback for a spin start to reset the countup appropriately based on if it was interrupted.
         * @param message The message indicating that the spin has started.
         */
        private onSpinStart( message: Zen.IMessage ): boolean {

            // Stop our start delay timer if it's active.
            Zen.TimerManager.stopTimer( this._delayTimerName );

            // If the count-up is active, flag that we were interrupted and skip the current scale tween.
            const countUpActive = Zen.DataManager.getValue( Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE );
            if ( countUpActive && ( this._currentTierTween !== undefined || this._config.tierTweens === undefined ) ) {

                // Skip the tween if one is defined.
                if ( this._currentTierTween !== undefined ) {
                    this._currentTierTween.applyTriggerAction( Zen.TweenTriggerAction.SKIP );
                }

                // Reset.
                this._interrupted = true;
                this.reset( true );

            } else {

                // Otherwise, clear the console win and reset with no delay since we're spinning out a completed count-up.
                this.reset( true, 0 );
            }
            return true;
        }

        /**
         * Callback for countup linger.
         * @param message The message indicating that the countup has begun lingering.
         */
        private onCountUpComplete( message: Zen.IMessage ): boolean {
            if ( this._currentTierTween !== undefined && !this._currentTierTween.paused ) {
                this._currentTierTween.applyTriggerAction( Zen.TweenTriggerAction.SKIP );
            }

            // Update win amount.
            Zen.Message.postPriority( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_UPDATE_WIN );

            // Post the tier's linger messages.
            Zen.Message.postPackages( Zen.ArrayUtilities.getClampedElement( this._config.tierLingerMessages, this._currentTierIndex ) );

            return true;
        }

        /**
         * Callback for countup completion to reset it appropriately if it wasn't interrupted.
         * @param message The message indicating that the countup has fully completed.
         */
        private onCountUpDone( message: Zen.IMessage ): boolean {

            // When a count-up is completed without having been interrupted, reset it to the default position.
            if ( !this._interrupted ) {
                this.reset();
            }

            // Post the tier's complete messages.
            Zen.Message.postPackages( Zen.ArrayUtilities.getClampedElement( this._config.tierCompleteMessages, this._currentTierIndex ) );

            return true;
        }

        /**
         * Attempts to perform a reset on the owner, cleaning up its position and scale and optionally fading it out.
         * @param doFadeOut Whether or not to fade out the owner as it resets.
         * @param delay The delay to apply before beginning the fade and positional reset.
         */
        private reset( doFadeOut: boolean = false, delay: number = this._config.interruptHoldDuration ): void {
            this._currentTierTween = undefined;

            // Reset the owner to its default position.
            Zen.Tween.to( this.owner, 0.25, {
                "delay": delay,
                "transform.position.x": 0,
                "transform.position.y": 0,
                "transform.scale.x": 1,
                "transform.scale.y": 1
            } );
            Zen.Message.postPriority( Countup.Notifications.ON_TIER_RESET_STARTED );

            // Fade it out after the given fade delay unless we're in free spins.
            const gameState = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );
            if ( doFadeOut ) {

                // Fade out the owner then run the completion stuff after the fade -- except in free spins
                // where we don't want to fade out the win value between spins, in which case just use a timer.
                if ( gameState !== GameStates.FREE_SPINS_STARTED && gameState !== GameStates.FREE_SPINS ) {
                    Zen.Tween.to( this.owner, this._config.fadeOutDuration, { delay, alpha: 0 } ).onComplete( this.onCountUpHideComplete.bind( this ) );
                } else {
                    Zen.TimerManager.startUniqueTimer( `${this.name}:HideCompleteTimer`, delay, this.onCountUpHideComplete.bind( this ) );
                }
            }
        }

        /**
         * Runs the tween for whatever the determined tier was and sets up proper completion callbacks.
         * This automatically handles interruptions and the possibility of no tweens being defined.
         */
        private startCurrentTween(): void {

            // Bail early if we were interrupted before starting.
            if ( this._interrupted ) {
                return;
            }

            // Start the value scale tween and update its completion messages to the appropriate one for the current tier.
            if ( this._currentTierTween !== undefined ) {

                this._currentTierTween.applyTriggerAction( Zen.TweenTriggerAction.START )
                    .options.messagesOnComplete = Zen.ArrayUtilities.getClampedElement( this._config.tierTweenCompleteMessages, this._currentTierIndex );
            }
        }

        /**
         * Callback for when the tween completes which hides the count up after a reset() call.
         */
        private onCountUpHideComplete(): void {
            Zen.Message.postPriority( Countup.Notifications.ON_TIER_RESET_COMPLETED );
        }

        /**
         * Callback for when the bet is changed to control resetting state and wiping out count up elements.
         * @param message The message indicating the bet was changed. Currently unused.
         */
        private onBetChange( message: Zen.IMessage ): boolean {

            // Ignore bet changes that aren't interrupting anything.
            if ( !Zen.DataManager.getValue( Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE ) ) {
                return false;
            }
            this._interrupted = true;

            // Skip the active scale tween if it's active.
            if ( this._currentTierTween !== undefined ) {
                this._currentTierTween.applyTriggerAction( Zen.TweenTriggerAction.SKIP );
                this._currentTierTween = undefined;
            }

            // AFTER skipping the tween, reset the owner's transform immediately.
            this.owner.transform.position.x = 0;
            this.owner.transform.position.y = 0;
            this.owner.transform.scale.x = 1;
            this.owner.transform.scale.y = 1;

            // Immediately hide the owner and clear the console text.
            this.owner.alpha = 0;

            return true;
        }
    }
}