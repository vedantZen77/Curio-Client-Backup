namespace Zen.Slots.Jackpot {

    /**
     * Handles a token collect jackpot's presentation.
     */
    export class JackpotComponent extends BaseComponent {

        /**
         * The action queue that controls the jackpot sequence.
         */
        private _actionQueue: Zen.IActionQueue;

        /**
         * An array of Spine animators for the token awards.
         * There may be none if none were configured.
         */
        private _tokenAwardAnimators: SpineAnimationComponent[] = [];

        /**
         * The Spine component for the jackpot itself.
         */
        private _potAnimator: SpineAnimationComponent;

        /**
         * The Spine component for revealing which jackpot award has been won.
         * May not exist if a bonus feature is used to reveal the award.
         */
        private _revealAnimator: SpineAnimationComponent;

        /**
         * The Spine component for the jackpot award summary display.
         * May not exist if a bonus feature is used to present the award.
         */
        private _awardAnimator: SpineAnimationComponent;

        /**
         * The current state of this jackpot.
         * Can be set to update this component to a defined state.
         */
        private _currentContext: IJackpotContext = {
            awardedTokenIndices: [],
            jackpotGrowthTier: 0,
            numberTokensDeposited: 0
        };

        /**
         * The information about the awarded jackpot.
         */
        private _jackpotAward: IJackpotAwardData;

        /**
         * Whether or not jackpot tokens have been awarded within this spin.
         */
        private _tokensAwarded: boolean = false;

        /**
         * Casted config.
         */
        protected _config: JackpotComponentConfig;

        /**
         * Creates a new component instance.
         * @param config The configuration for this component.
         */
        public constructor( config: JackpotComponentConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Unloads resources loaded by this component.
         */
        public destroy(): void {
            super.destroy();
            this._actionQueue.clear();
            this._currentContext = undefined;
            this._jackpotAward = undefined;
        }

        /**
         * Performs initialization and linking routines on this component.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {

            // Create the token animators, if any were configured.
            this.setupTokenAwardAnimators();

            // Create an action queue.
            this._actionQueue = new Zen.ActionQueue( this.uniqueName + "_ActionQueue" );

            super.initialize( components, behaviors );
        }

        /**
         * Performs logic which must be run before the first update on this entity.
         */
        public preupdate(): void {
            super.preupdate();

            // Subscribe to all relevant messages.
            if ( Utilities.exists( this._config.isListening ) ) {
                this.isListening = this._config.isListening;
            }
            this.doSubscriptions();

            // Find the pot animator, first in the parent, then broaden it to the level.
            this._potAnimator = this.gameObject.getParent().getComponentByName<SpineAnimationComponent>( this._config.potAnimatorName );
            if ( !Utilities.exists( this._potAnimator ) ) {

                // We didn't find the animator yet. Search everywhere.
                this._potAnimator = this._level.getComponentByName<SpineAnimationComponent>( this._config.potAnimatorName );

                // Can't find it.
                if ( !Utilities.exists( this._potAnimator ) ) {
                    throw new Error( "JackpotComponent:: Could not find pot animator with name " + this._config.potAnimatorName );
                }
            }

            // Find the reveal animator.
            // The reveal may be handled by a bonus game rather than an animation controlled by this, so this may not exist.
            if ( Utilities.exists( this._config.awardConfig.revealAnimatorName ) ) {
                this._revealAnimator = this.gameObject.getParent().getComponentByName<SpineAnimationComponent>( this._config.awardConfig.revealAnimatorName );
                if ( !Utilities.exists( this._revealAnimator ) ) {
                    throw new Error( "JackpotComponent:: Could not find reveal animator with name " + this._config.awardConfig.revealAnimatorName );
                }
            }

            // Find the award animator.
            // The award may be handled by a bonus game rather than an animation controlled by this, so this may not exist.
            if ( Utilities.exists( this._config.awardConfig.awardAnimatorName ) ) {
                this._awardAnimator = this.gameObject.getParent().getComponentByName<SpineAnimationComponent>( this._config.awardConfig.awardAnimatorName );
                if ( !Utilities.exists( this._awardAnimator ) ) {
                    throw new Error( "JackpotComponent:: Could not find award animator with name " + this._config.awardConfig.awardAnimatorName );
                }
            }
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): JackpotComponent {
            let clone = new JackpotComponent( this._config );
            clone.cloneFrom( this );
            return clone;
        }

        /**
         * Creates the configured number of token award animators.
         */
        private setupTokenAwardAnimators(): void {

            // Return if we have no tokens.
            if ( !Utilities.exists( this._config.tokenConfig.numberTokenAwardAnimators ) || this._config.tokenConfig.numberTokenAwardAnimators <= 0 ) {
                return;
            }

            // Create as many token animators as we need.
            let tokenName: string = this._config.tokenConfig.tokenAwardAnimatorName;
            let originalAnimator: ComponentDefinition = Zen.Engine.components[tokenName];
            if ( !Utilities.exists( originalAnimator ) ) {
                throw new Error( "JackpotComponent:: Cannot find token award animator component " + tokenName );
            }

            let animator: SpineAnimationComponent;
            for ( let index = 0; index < this._config.tokenConfig.numberTokenAwardAnimators; index++ ) {

                // Clone the original token award animator.
                animator = ( originalAnimator.clone() as SpineAnimationComponent );
                this._tokenAwardAnimators.push( animator );
                this.gameObject.addComponent( animator );
            }
        }

        /**
         * Sets up the token award sequence action queue. This queue proceeds when any one of the playTokenAwardMessages is received.
         * @param message The triggering message (unused).
         */
        private setupTokenAwardSequence( message: Zen.IMessage ): boolean {

            // Ditch out if we're not taking messages.
            if ( !this.isListening ) {
                return true;
            }

            // Listen for any of the messages that kick off the token award sequence.
            // If nothing is set there, this queue will execute immediately upon the setup message.
            if ( Utilities.existsAny( this._config.tokenConfig.playTokenAwardMessages ) ) {
                this._actionQueue.add( new Zen.MessageListenAction( this._config.tokenConfig.playTokenAwardMessages ) );
            }

            // ===== Token award animations =====
            if ( this._tokenAwardAnimators.length > 0 ) {

                // Setup and play the token award.
                this._actionQueue.add( new Zen.CallbackAction( this.setupTokenAwardAnimations.bind( this ) ) );
                this._actionQueue.add( new Zen.CallbackAction( this.playTokenAwardAnimations.bind( this ) ) );

                // Listen for the internal message saying the award has played.
                this._actionQueue.add( new Zen.MessageListenAction( JackpotMessages.TOKENS_AWARDED ) );

                // Clear the finished animators.
                this._actionQueue.add( new CallbackAction( this.clearTokenAwardAnimations.bind( this ) ) );
            }

            // ===== Pot deposit. =====
            // Running this without the above token awards will play a generic deposit animation.
            this._actionQueue.add( new Zen.CallbackAction( this.setupDeposit.bind( this ) ) );

            // This plays whatever anim the above set up.
            this._actionQueue.add( new SpineAnimationAction( this._potAnimator, undefined, undefined, undefined, undefined, true ) );

            // Execute as soon as it's built, as the first step is to wait for initiation messages.
            this._actionQueue.execute();
            return true;
        }

        /**
         * Saves off the index of a landed token symbol.
         * @param message The message with the info about the landed symbol.
         */
        private onTokenSymbolLanded( message: Zen.IMessage ): boolean {

            // Ditch out if we're not taking messages.
            if ( !this.isListening ) {
                return true;
            }

            // Determine whether we're getting a single or collection of cells.
            if ( message.parcel.affectedCell !== undefined ) {

                // Get the event data about the land and save off the symbol's index.
                // We will map these indices to the animations for collecting each token.
                let eventData: Zen.Slots.SymbolPhaseEventData = ( message.parcel as Zen.Slots.SymbolPhaseEventData );
                let visIndex: number = eventData.affectedCell.index;
                this._currentContext.awardedTokenIndices.push( visIndex );
                this._tokensAwarded = true;
            } else if ( message.parcel.affectedCells !== undefined ) {

                // Get the event data about the land and save off all symbol indices.
                // We will map these indices to the animations for collecting each token.
                let eventData: Zen.Slots.SymbolMatrixPhaseEventData = ( message.parcel as Zen.Slots.SymbolMatrixPhaseEventData );
                for ( const cell of eventData.affectedCells ) {
                    let visIndex: number = cell.index;
                    this._currentContext.awardedTokenIndices.push( visIndex );
                    this._tokensAwarded = true;
                }
            } else {
                zenDiagnostics.error( "JackpotComponent:: Token collect message " + message.code + " sent without valid phase event data." );
            }

            return true;
        }

        /**
         * Saves off the index of a direct-awarded token.
         * This does not have to be awarded by a symbol.
         * @param message The message with the index of the award.
         */
        private onTokenDirectAward( message: Zen.IMessage ): boolean {

            // Ditch out if we're not taking messages.
            if ( !this.isListening ) {
                return true;
            }

            // Save the award index.
            // We will map these indices to the animations for collecting each token.
            let index: number = message.parcel;
            this._currentContext.awardedTokenIndices.push( index );
            this._tokensAwarded = true;

            return true;
        }

        /**
         * Applies the landed token award animations to the token animators.
         */
        private setupTokenAwardAnimations(): void {

            // Don't proceed with any of this if no tokens were awarded.
            if ( this._currentContext.awardedTokenIndices.length <= 0 ) {
                this._actionQueue.clear();
                return;
            }

            // Error if we got more tokens than we can handle.
            if ( this._currentContext.awardedTokenIndices.length > this._tokenAwardAnimators.length ) {
                zenDiagnostics.error( this._currentContext.awardedTokenIndices.length + " token awards have been set while only "
                    + this._tokenAwardAnimators.length + " animators are available." );
                return;
            }

            // First clear all existing animations to make sure this is set up fresh
            this.clearTokenAwardAnimations();

            // Set all landed tokens to an animator
            let tokenIndex: number;
            let animationName: string;
            let animationMappings: NumericDictionary<string> = this._config.tokenConfig.tokenDepositAnimationMappings;
            for ( let index = 0; index < this._currentContext.awardedTokenIndices.length; index++ ) {

                // Get the animation for the symbol index.
                tokenIndex = this._currentContext.awardedTokenIndices[index];
                animationName = animationMappings[tokenIndex];

                // If we found no animation, we can't handle this index, so error.
                if ( !Utilities.exists( animationName ) || animationName === "" ) {
                    zenDiagnostics.error( "Token awarded with an unexpected index " + tokenIndex +
                        ". Ensure the correct mappings are configured." );
                    continue;
                }

                // Set up the next animation, to be kicked off all at once.
                this._tokenAwardAnimators[index].findAndSetNext( animationName );
            }
        }

        /**
         * Plays the animation set for all token award animators that have been set up.
         */
        private playTokenAwardAnimations(): void {

            // Message that we're playing a token award.
            this.postJackpotMessages( this._config.messages.onTokenAward );

            // Play all the award animations.
            for ( let index = 0; index < this._currentContext.awardedTokenIndices.length; index++ ) {

                // Play the animations we  already set up.
                this._tokenAwardAnimators[index].playNext();
                this._tokenAwardAnimators[index].isVisible = true;

                // If this is the last symbol that landed, set up the completion callback message.
                // This ensures the callback is only called once.
                if ( index + 1 === this._currentContext.awardedTokenIndices.length ) {
                    this._tokenAwardAnimators[index].addContextualCompletionCallback( () => { Zen.Message.post( JackpotMessages.TOKENS_AWARDED ); } );
                }
            }
        }

        /**
         * Clears the callbacks for all token award animators.
         */
        private clearTokenAwardAnimations(): void {

            // Clear out all animations and callbacks, and set these invisible.
            for ( const animator of this._tokenAwardAnimators ) {

                animator.clearAllCallbacks();
                animator.nextAnimationId = undefined;
                animator.nextAnimationSequenceId = undefined;
                animator.isVisible = false;
            }
        }

        /**
         * Sets up the animation for depositing the banked tokens.
         */
        private setupDeposit(): void {

            // Only count tokens toward growing the pot if we're not already at the max pot level.
            if ( Utilities.exists( this._config.tokenConfig ) && this._currentContext.jackpotGrowthTier < this._config.tokenConfig.potGrowthTiers ) {

                // Determine whether the number of collected tokens should equal the number landed, or collapse to count as 1, based on config.
                let numberAwardedTokens: number = this._config.tokenConfig.collapseCollectedTokens ? 1 : this._currentContext.awardedTokenIndices.length;

                // Add the awarded tokens to the running deposit total.
                this._currentContext.numberTokensDeposited += numberAwardedTokens;
            } else {
                this._currentContext.numberTokensDeposited = 0;
            }
            this._currentContext.awardedTokenIndices.length = 0;

            // If we've collected enough tokens to grow the pot, play that animation.
            // Otherwise, play the normal deposit anim.
            let animationName: string;
            let tokensToGrow: number = ( this._config.tokenConfig.tokensToGrowOverrides[this._currentContext.jackpotGrowthTier] ??
                this._config.tokenConfig.tokensToGrowPot );
            if ( Utilities.exists( this._config.tokenConfig ) && this._currentContext.numberTokensDeposited >= tokensToGrow ) {

                // Play the growth anim, if we have it.
                if ( Utilities.exists( this._config.animationConfig.growAnimationPrefix ) ) {
                    animationName = this._config.animationConfig.growAnimationPrefix + "_" + this._currentContext.jackpotGrowthTier;
                } else {

                    // Otherwise the config is wrong, so just play deposit.
                    zenDiagnostics.error( "Attempted to grow jackpot without growAnimationPrefix configured." );
                    animationName = this._config.animationConfig.depositAnimationName;
                }

                // Grow the pot and post about it.
                this._currentContext.jackpotGrowthTier++;
                this.postJackpotMessages( this._config.messages.onPotGrowth );

                // Count any overflow tokens toward the next tier up.
                // If you got enough tokens to grow 2 tiers, the second tier up will play on the next token deposited.
                // This ensures sequential growth.
                this._currentContext.numberTokensDeposited -= tokensToGrow;
            } else {

                // Use the deposit animation.
                animationName = this._config.animationConfig.depositAnimationName;
            }

            // Set this as the next animation.
            this._potAnimator.findAndSetNext( animationName );
        }

        /**
         * Called from the game controller action queue when it is the jackpot's turn to go.
         */
        private onJackpotPresentationStart( message: IMessage ): boolean {

            // Ditch out if we're not taking messages.
            if ( !this.isListening ) {
                return true;
            }

            this._jackpotAward = message.parcel;

            // If we didn't win, resolve immediately.
            if ( !Utilities.exists( this._jackpotAward ) ) {

                // Send the completion message. Do not hold up the game for the animations if it won't win.
                Message.post( JackpotMessages.JACKPOT_COMPLETED );

                // Resolve the tease.
                if ( this._tokensAwarded && Utilities.exists( this._config.animationConfig.teaseOutro ) ) {
                    this._actionQueue.add( new SpineAnimationAction( this._potAnimator, this._config.animationConfig.teaseOutro,
                        undefined, undefined, undefined, true ) );
                }
                this._tokensAwarded = false;

                // Reset the pot for the next spin.
                this._actionQueue.add( new CallbackAction( this.resetJackpot.bind( this ) ) );

                // Execute immediately.
                this._actionQueue.execute();
                return true;
            }

            // Notify of the start.
            this._actionQueue.add( new CallbackAction( this.postJackpotMessages.bind( this, this._config.messages.onStart ) ) );

            // Trigger the pot. (Close and rattle around)
            if ( Utilities.exists( this._config.animationConfig.triggerAnimationName ) ) {
                this._actionQueue.add( new SpineAnimationAction( this._potAnimator, this._config.animationConfig.triggerAnimationName ) );
            }

            // Daisy wheel if we don't have the assets to present past this point. Keep anticipating throughout.
            if ( Utilities.exists( this._config.awardConfig ) && Utilities.exists( this._config.awardConfig.assetSetName ) ) {
                if ( !AssetManager.isAssetSetLoaded( this._config.awardConfig.assetSetName ) ) {
                    this._actionQueue.add( new DaisyWheelAction( [this._config.awardConfig.assetSetName] ) );
                }
            }

            // Unlock the pot. (Burst open and reveal)
            if ( Utilities.exists( this._config.animationConfig.unlockAnimationName ) ) {
                this._actionQueue.add( new SpineAnimationAction( this._potAnimator, this._config.animationConfig.unlockAnimationName ) );
            }

            // Pot clears out after triggering
            this._currentContext.numberTokensDeposited = 0;
            this._currentContext.jackpotGrowthTier = 0;

            // Start the award reveal sequence.
            // Handle here if using an animator controlled by this handler.
            if ( Utilities.exists( this._revealAnimator ) ) {
                this._actionQueue.add( new CallbackAction( this.playAwardReveal.bind( this ) ) );
                this._actionQueue.add( new CallbackAction( this.postJackpotMessages.bind( this, this._config.messages.onReveal ) ) );
                this._actionQueue.add( new SpineAnimationListenerAction( this._revealAnimator, undefined, true ) );
            } else if ( this._config.messages.onReveal !== undefined && this._config.messages.onReveal.length > 0 ) {

                // Otherwise, if messages are configured for this, it must be handled elsewhere.
                this._actionQueue.add( new CallbackAction( this.postJackpotMessages.bind( this, this._config.messages.onReveal ) ) );
                this._actionQueue.add( new MessageListenAction( JackpotMessages.REVEAL_COMPLETED ) );
            }

            // Award the jackpot prize.
            if ( Utilities.exists( this._awardAnimator ) ) {

                // Award screen display.
                this._actionQueue.add( new CallbackAction( this.displayAward.bind( this ) ) );
                this._actionQueue.add( new SpineAnimationListenerAction( this._awardAnimator ) );

                // If we have a linger timer, start that but subscribe to user interruption for it.
                if ( this._config.awardConfig.awardScreenLingerTime !== undefined ) {
                    this._actionQueue.add( new CallbackAction( this.handleInterruptSubscription.bind( this, true ) ) );
                    this._actionQueue.add( new TimerSecondsAction( this.uniqueName + ":JackpotLingerTimer", this._config.awardConfig.awardScreenLingerTime ) );
                    this._actionQueue.add( new CallbackAction( this.handleInterruptSubscription.bind( this, false ) ) );
                }

                // Award screen outro.
                // It will either call an animation or fade out based on config.
                if ( Utilities.exists( this._config.animationConfig.awardOutro ) ) {
                    this._actionQueue.add( new SpineAnimationAction( this._awardAnimator, this._config.animationConfig.awardOutro ) );
                } else if ( Utilities.exists( this._config.awardConfig.awardFadeOutDuration ) ) {
                    this._actionQueue.add( new TweenToAction( this._awardAnimator, this._config.awardConfig.awardFadeOutDuration, { alpha: 0 } ) );
                }
                this._actionQueue.add( new CallbackAction( this.postJackpotMessages.bind( this, this._config.messages.onRemoveJackpotAward ) ) );
            }

            // Reveal animator outro
            // It will either call an animation or fade out based on config.
            if ( Utilities.exists( this._revealAnimator ) ) {
                if ( Utilities.exists( this._config.animationConfig.revealOutro ) ) {
                    this._actionQueue.add( new SpineAnimationAction( this._revealAnimator, this._config.animationConfig.awardOutro ) );
                } else if ( Utilities.exists( this._config.awardConfig.revealFadeOutDuration ) ) {
                    this._actionQueue.add( new TweenToAction( this._revealAnimator, this._config.awardConfig.revealFadeOutDuration, { alpha: 0 } ) );
                }
            }

            // Jackpot complete.
            this._actionQueue.add( new MessagePostAction( JackpotMessages.JACKPOT_COMPLETED ) );
            this._actionQueue.add( new CallbackAction( this.onJackpotPresentationComplete.bind( this ) ) );

            // Execute immediately.
            this._actionQueue.execute();
            return true;
        }

        /**
         * Plays the jackpot award sequence.
         */
        private playAwardReveal(): void {
            this._revealAnimator.isVisible = true;
            this._revealAnimator.alpha = 1;
            let animationName: string = this._config.animationConfig.revealPrefix + "_" + this._jackpotAward.jackpotIndex;

            this._revealAnimator.findAndPlay( animationName );
        }

        /**
         * Resets the jackpot to be ready for a new spin.
         */
        private resetJackpot(): void {

            // Reset the jackpot.
            this._jackpotAward = undefined;
            this._currentContext.awardedTokenIndices.length = 0;
            if ( Utilities.exists( this._awardAnimator ) ) {
                this._awardAnimator.clearAllCallbacks();
            }
            if ( Utilities.exists( this._revealAnimator ) ) {
                this._revealAnimator.clearAllCallbacks();
            }
            this.clearTokenAwardAnimations();
            Zen.Message.post( JackpotMessages.JACKPOT_SEQUENCE_COMPLETED );
            this._actionQueue.clear();
        }

        /**
         * Overwrites the current jackpot context with the one sent, and updates the pot animator.
         * @param message The message sent containing a jackpot context parcel.
         */
        private setCurrentContext( message: Zen.IMessage ): boolean {

            // Ditch out if we're not taking messages.
            if ( !this.isListening ) {
                return true;
            }

            if ( Utilities.exists( message.parcel ) ) {
                this._currentContext = message.parcel;

                // If anything wasn't defined reset that field
                if ( !Utilities.exists( this._currentContext.jackpotGrowthTier ) ) {
                    this._currentContext.jackpotGrowthTier = 0;
                }

                if ( !Utilities.exists( this._currentContext.numberTokensDeposited ) ) {
                    this._currentContext.numberTokensDeposited = 0;
                }

                if ( !Utilities.exists( this._currentContext.awardedTokenIndices ) ) {
                    this._currentContext.awardedTokenIndices = [];
                }
            } else {
                // If nothing is sent, reset everything
                this._currentContext = {
                    awardedTokenIndices: [],
                    jackpotGrowthTier: 0,
                    numberTokensDeposited: 0
                };
            }

            // Refresh to the new context
            this.refreshJackpot();
            return true;
        }

        /**
         * Refreshes the jackpot to the current context.
         * Called whenever SET_JACKPOT_CONTEXT is posted.
         */
        private refreshJackpot(): void {

            // Play the pot tier animation.
            if ( this._config.animationConfig.tierAnimationPrefix !== undefined ) {
                this._potAnimator.findAndPlay( this._config.animationConfig.tierAnimationPrefix + "_" + this._currentContext.jackpotGrowthTier );
                this._potAnimator.update( 0 );
            }

            // Set up the token awards in case we're in the middle of things and will need them.
            // If this is called again normally by the main queue, it's no harm.
            if ( this._tokenAwardAnimators.length > 0 ) {
                this.setupTokenAwardAnimations();
            }
        }

        /**
         * Upon REQUEST_JACKPOT_CONTEXT, sends back the current jackpot context.
         * @param message The message that triggered this.
         */
        private sendCurrentContext( message: Zen.IMessage ): boolean {

            // Ditch out if we're not taking messages.
            if ( !this.isListening ) {
                return true;
            }

            Zen.Message.post( JackpotMessages.REPORT_JACKPOT_CONTEXT, this._currentContext );
            return true;
        }

        /**
         * Displays the award summary.
         */
        private displayAward(): void {

            // Play the animation for the award won.
            if ( Utilities.exists( this._config.animationConfig.awardPrefix ) ) {
                let animationId: string = this._config.animationConfig.awardPrefix + "_" + this._jackpotAward.jackpotIndex;
                this._awardAnimator.findAndPlay( animationId );
                this._awardAnimator.isVisible = true;
            } else {
                zenDiagnostics.error( "Jackpot award played with no awardPrefix configured" );
            }

            // Show the jackpot value text.
            let awardText = Zen.CurrencyManager.formatCurrency( this._jackpotAward.winAmount, false );
            Message.post( JackpotMessages.SHOW_JACKPOT_AWARD, { text: awardText } );

            // Send the messages that the award display has started.
            this.postJackpotMessages( this._config.messages.onAward );
        }

        /**
         * Called on WINDOW_MOUSE_DOWN to skip the JackpotLingerTimer and fade out the award screen
         * @param message The message that triggered this
         */
        private interruptAwardScreen( message: Zen.IMessage ): boolean {

            // Ditch out if we're not taking messages.
            if ( !this.isListening ) {
                return true;
            }

            TimerManager.skipTimer( this.uniqueName + ":JackpotLingerTimer" );
            return true;
        }

        /**
         * After the jackpot award is fully off the screen, reset the last variables
         */
        private onJackpotPresentationComplete(): void {
            this.postJackpotMessages( this._config.messages.onComplete );
            this.resetJackpot();
            if ( this._config.animationConfig.clearAll !== undefined ) {
                this._potAnimator.findAndPlay( this._config.animationConfig.clearAll );
            }
            this._tokensAwarded = false;
        }

        /**
         * Processes an array of simple message objects and posts all of them.
         * @param messages The message definitions to be posted.
         */
        private postJackpotMessages( messages: IMessagePackage[] ): void {

            // If no messages were given, return.
            if ( !Utilities.existsAny( messages ) ) {
                return;
            }

            // Build the parcel from the current context.
            let parcel;
            if ( Utilities.exists( this._jackpotAward ) ) {
                parcel = {
                    ...this._currentContext,
                    ...this._jackpotAward
                };
            } else {
                parcel = {
                    ...this._currentContext
                };
            }

            // Post all packages with the generated parcel.
            Zen.Message.postPackages( messages, parcel, this );
        }

        /**
         * Subscribes to the appropriate messages.
         */
        private doSubscriptions(): void {

            // Only listen to symbol lands if a token-awarding symbol is configured.
            if ( Utilities.exists( this._config.tokenConfig ) && Utilities.exists( this._config.tokenConfig.tokenAwardSymbolMessages ) ) {
                this.subscribeAll( this._config.tokenConfig.tokenAwardSymbolMessages, this.onTokenSymbolLanded.bind( this ) );
            }

            // Only listen to this if a direct award is configured.
            if ( Utilities.exists( this._config.tokenConfig ) && Utilities.exists( this._config.tokenConfig.tokenDirectAwardMessages ) ) {
                this.subscribeAll( this._config.tokenConfig.tokenDirectAwardMessages, this.onTokenDirectAward.bind( this ) );
            }

            // To be called with the jackpot info to set up the presentation.
            if ( Utilities.exists( this._config.tokenConfig ) ) {
                this.subscribeAll( this._config.tokenConfig.setupMessages, this.setupTokenAwardSequence.bind( this ) );
            }

            // To be called when the award should start playing.
            // Expects an IJackpotAward parcel.
            this.subscribe( JackpotMessages.START_JACKPOT, this.onJackpotPresentationStart.bind( this ) );

            // To be called with the context the jackpot should set itself to currently.
            this.subscribe( JackpotMessages.SET_JACKPOT_CONTEXT, this.setCurrentContext.bind( this ) );

            // To be called when the jackpot must report its current context.
            this.subscribe( JackpotMessages.REQUEST_JACKPOT_CONTEXT, this.sendCurrentContext.bind( this ) );
        }

        /**
         * Handle the subscription to the interrupt interaction message.
         * @param doSubscribe Whether to unsubscribe from the interrupt
         */
        private handleInterruptSubscription( doSubscribe: boolean ): void {
            if ( doSubscribe ) {
                this.subscribe( SystemMessage.WINDOW_MOUSE_DOWN, this.interruptAwardScreen.bind( this ) );
            } else {
                this.unsubscribe( SystemMessage.WINDOW_MOUSE_DOWN );
            }
        }
    }
}