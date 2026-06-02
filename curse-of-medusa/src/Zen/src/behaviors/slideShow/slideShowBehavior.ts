module Zen {

    /**
     * Data sent with messages that initiate a transition
     */
    interface ISlideShowTransitionData {

        /**
         * The name of the slide to transition to
         */
        newSlideName?: string;

        /**
         * Whether or not to tween upon transitioning
         */
        tweenOnTransition?: boolean;
    }

    /**
     * Data sent with messages that indicate a transition has occurred
     */
    interface ISlideShowTransitionOccurredData {

        /**
         * The name of the slide being transitioned to
         */
        newSlideName: string;

        /**
         * The name of the slide being transitioned away from
         */
        prevSlideName: string;

        /**
         * Flag indicating if the transition occurred from user input
         */
        userInitiated: boolean;
    }

    /**
     * Transitions between DisplayComponents on a timer
     */
    export class SlideShowBehavior extends BaseBehavior {

        /**
         * The name of the default blank slide. Nothing will be displayed.
         */
        public static readonly BLANK_SLIDE_NAME: string = "BLANK_SLIDE";

        /**
         * Whether this slide show is currently running
         */
        protected _isRunning: boolean = false;

        /**
         * The name of the current slide deck
         */
        protected _currentDeckName: string;

        /**
         * The current slide deck array
         */
        protected _currentDeck: ISlideEntry[];

        /**
         * The index of the current slide within the deck
         */
        protected _currentSlideIndex: number = -1;

        /**
         * The name of the current slide
         */
        protected _currentSlideEntry: ISlideEntry;

        /**
         * The current slide game entity
         */
        protected _currentSlideEntity: IGameEntity;

        /**
         * The delay before the next transition occurs
         */
        protected _transitionDelay: number = -1;

        /**
         * Whether a transition is pending for the next time the show is running
         */
        protected _pendingTransition: boolean = false;

        /**
         * An array storing all requested decks
         */
        protected _deckQueue: string[] = [];

        /**
         * Casted config reference.
         */
        protected _config: SlideShowBehaviorConfig;

        /**
         * List of all active tweens. Needed so they can be cleared if another transition comes
         * before previous one completes.
         */
        protected _activeTweens: Tween[] = [];

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SlideShowBehaviorConfig ) {
            super( config );

            this._config = config;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this.clearActiveTweens();
            this._activeTweens = undefined;
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            // Subscribe to messages
            this.subscribeAll( this._config.messages.start, this.onStartMessage.bind( this ) );
            this.subscribeAll( this._config.messages.stop, this.onStopMessage.bind( this ) );
            this.subscribeAll( this._config.messages.play, this.onPlayMessage.bind( this ) );
            this.subscribeAll( this._config.messages.pause, this.onPauseMessage.bind( this ) );
            this.subscribeAll( this._config.messages.transition, this.onTransitionMessage.bind( this ) );
            this.subscribeAll( this._config.messages.userInitiatedTransition, this.onUserInitiatedTransitionMessage.bind( this ) );

            if ( !ObjectUtilities.isObjectEmpty( this._config.messages.changeDeck ) ) {
                // Get the keys for all the decks to change to
                let keys = Object.keys( this._config.messages.changeDeck );
                for ( const key of keys ) {
                    // Get the messages associated with each deck
                    let messageCodes: string[] = this._config.messages.changeDeck[key];
                    for ( const messageCode of messageCodes ) {
                        // Subscribe to each message with the deck key associated
                        this.subscribe( messageCode, ( ( message: IMessage ) => this.onChangeDeckMessage( message, key ) ).bind( this ) );
                    }
                }
            }

            // If this is set to autoplay, start it right away.
            if ( this._config.autoplay ) {

                // Set the initial slide deck if autoPlay is enabled
                this.changeDeck( this.getInitialDeckName(), true );

                // Start up the slideshow presentation
                this.start( true );
            }
        }

        /**
         * Performs update routines on this behavior.
         * @param delta The delta time in milliseconds since the last frame.
         */
        public update( delta: number ): void {
            super.update( delta );

            // Do nothing if we're not running the show or updating the timer
            if ( !this._isRunning && !this._config.continueTimerWhilePaused ) {
                return;
            }

            // Decrement transition timer, only if we have more than 1 slide
            if ( this._currentDeck?.length > 1 && this._transitionDelay > 0 ) {
                this._transitionDelay -= delta;

                if ( this._transitionDelay <= 0 ) {
                    // If we're running, transition
                    if ( this._isRunning ) {
                        this.transition();
                    } else { // Otherwise we used continueTimerWhilePaused and need to queue the transition
                        this._pendingTransition = true;
                    }
                }
            }
        }

        /**
         * Starts the slide show
         */
        public start( setupAutoplay?: boolean ): void {
            // If the show is already running, do nothing.
            // This prevents slides doubling up or transitioning erratically if you have multiple conditions for starting.
            if ( this._isRunning ) {
                return;
            }

            // clear any active tweens in case this is called before last transition completed
            this.clearActiveTweens();

            // Start the timer
            this.resetDelay();
            this._isRunning = true;

            // Do the intro fade in, if configured to do so
            if ( this._config.doIntroOnStart ) {
                this.selectNextSlide( this._config.initialSlideIndex );
                this.doTweenIn();
            } else if ( setupAutoplay ) { // If we're autoplaying, but not doing an intro, we have to start with a slide visible.
                this.selectNextSlide( this._config.initialSlideIndex );

                // If we have a slide to start with (not starting on as blank slide), make it visible.
                if ( Utilities.exists( this._currentSlideEntity ) ) {
                    this._currentSlideEntity.isVisible = true;
                }
            }
        }

        /**
         * Stops the slide show
         */
        public stop(): void {
            // If the show is already stopped, do nothing.
            // This prevents outros being called unnecessarily.
            if ( !this._isRunning ) {
                return;
            }

            // Empty queue if populated
            if ( this._deckQueue.length > 0 ) {
                this._deckQueue = [];
            }

            this.completeDeck();
        }

        /**
         * Plays the slide show timer
         */
        public play(): void {
            this._isRunning = true;

            // If a transition was pending while paused, transition now
            if ( this._pendingTransition ) {
                this.transition();
            }
        }

        /**
         * Pauses the slide show timer
         */
        public pause(): void {
            this._isRunning = false;
        }

        /**
         * Skips immediately to the next deck in queue
         */
        public nextDeckInQueue(): void {
            this.completeDeck();

            // Change to any pending decks in the queue
            if ( this._deckQueue.length > 0 ) {
                this.changeDeck( this._deckQueue.shift(), false );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new SlideShowBehavior( this._config );
        }

        /**
         * returns the name of the deck to use when initialized
         */
        protected getInitialDeckName(): string {

            // If there is no initial deck specified, just get the first deck.
            return this._config.initialDeck.getValue() ?? Object.keys( this._config.slideDecks )[0];
        }

        /**
         * Changes the current slide deck to the one provided.
         * @param deckName The name of the slide deck to change to.
         * @param isInitialDeck Whether or not this transition is due to the initial deck transition.
         * @param initialSlide The initial slide to transition into in the new deck.
         */
        protected changeDeck( deckName: string, isInitialDeck: boolean = false, initialSlide?: string, tweenOnTransition?: boolean ): void {
            // If the new deck is the same as the current, do nothing
            if ( deckName === this._currentDeckName && !this._config.canTransitionToSameDeck ) {
                return;
            }

            let newDeck = this._config.slideDecks[deckName];

            // Error if we can't find the provided deck
            if ( newDeck === undefined ) {
                zenDiagnostics.error( "SlideShowBehavior: Slide deck " + deckName + " not found in slide show " + this.name );
                return;
            }

            this._currentSlideIndex = this._config.initialSlideIndex;
            this._currentDeckName = deckName;
            this._currentDeck = newDeck;

            // If slideshow is currently not playing, reset index to initial and restart the slideshow
            if ( !this._isRunning && !this._config.autoplay ) {
                this.start();
            }

            // Don't do the transition if this is just setting up the first deck
            if ( !isInitialDeck && this._config.doTransitionOnDeckChange ) {
                this.transition( initialSlide, tweenOnTransition );
            }

            /* DEBUG_START */
            zenDiagnostics.debug( "SlideShowBehavior: Deck changed to " + this._currentDeckName );
            /* DEBUG_END */
        }

        /**
         * Clears all active tweens. Necessary if a transition or change deck occurs while a previous
         * transition may already be in progress.
         */
        protected clearActiveTweens(): void {
            for ( let tween of this._activeTweens ) {
                // seek to end of tween to not leave the component in the middle of the tween
                tween.seek( 1 );
                tween.destroy();
            }
            this._activeTweens = [];
        }

        /**
         * Handles when a deck completes by resetting values and tweening out the current deck
         */
        protected completeDeck(): void {
            // clear any active tweens in case this is called before last transition completed
            this.clearActiveTweens();

            // Stop the timer
            this._transitionDelay = -1;
            this._isRunning = false;

            // Do the outro fade out, if configured to do so
            if ( this._config.doOutroOnStop ) {
                this.doTweenOut();
            }
        }

        /**
         * Selects and sets a new slide index from within the deck
         * @param indexOverride (Optional) The index at which to select the next slide, regardless of normal selection behavior.
         */
        protected selectNextSlide( indexOverride?: number ): void {

            // If we have an index override, use that instead.
            if ( Utilities.exists( indexOverride ) ) {
                this._currentSlideIndex = indexOverride;
                this._currentSlideEntry = this._currentDeck[this._currentSlideIndex];

                this.getNextSlideEntity();
                return;
            }

            // Get a random next slide if configured
            if ( this._config.useRandomOrder ) {
                let nextSlideEntry: ISlideEntry;

                // Get a random new slide until it is different from the previous, if there is more than one.
                if ( this._currentDeck.length > 1 ) {
                    do {
                        nextSlideEntry = ( MathUtilities.selectWeightedElement( this._currentDeck ) as ISlideEntry );
                    } while ( Utilities.exists( this._currentSlideEntry ) && nextSlideEntry.name === this._currentSlideEntry.name );
                } else { // Otherwise always use the first one.
                    nextSlideEntry = this._currentDeck[0];
                }

                this._currentSlideEntry = nextSlideEntry;
                this._currentSlideIndex = this._currentDeck.indexOf( nextSlideEntry );
            } else { // Otherwise get the next slide in the array, wrapping if needed
                if ( this._currentSlideIndex >= this._currentDeck.length - 1 && !this._config.loop ) {
                    this.nextDeckInQueue();
                    return;
                }

                this._currentSlideIndex = ( this._currentSlideIndex + 1 ) % this._currentDeck.length;
                this._currentSlideEntry = this._currentDeck[this._currentSlideIndex];
            }

            this.getNextSlideEntity();
        }

        /**
         * Gets the slide entity from the level with the name of _currentSlideEntry
         */
        protected getNextSlideEntity(): void {
            // Get the level this is in
            let level = this.getLevelFromHierarchy();

            if ( !level ) {
                zenDiagnostics.error( "SlideShowBehavior: " + this.name + " could not find a level reference for getNextSlideEntity()!" );
                return;
            }

            // Get the new slide entity
            let entityName: string = this._currentSlideEntry.name;

            // If the new slide is explicitly set to blank, we will transition to an empty slide
            if ( entityName === SlideShowBehavior.BLANK_SLIDE_NAME ) {
                this._currentSlideEntity = undefined;
                return;
            }

            // Check first for components
            let newSlideEntity: IGameEntity = level.getComponentByName( entityName );
            if ( newSlideEntity === undefined ) {
                // Check next for objects
                newSlideEntity = level.getObject( entityName );
                if ( newSlideEntity === undefined ) {
                    // If it can't be found, error out and don't change the current slide
                    zenDiagnostics.error( "SlideShowBehavior: Next slide entity " + entityName +
                        " not found from deck " + this._currentDeckName + " in slide show " + this.name );
                    return;
                }
            }

            // Set the new slide
            this._currentSlideEntity = newSlideEntity;
        }

        /**
         * Transitions to the next slide
         * @param newSlideName (Optional) The name of the specific new slide to transition to. By default, the behavior will select the next slide
         * @param tweenOnTransition (Optional) If the in/out tweens should occur during this transition
         * @param slideIndexOverride (Optional) The index of the slide to use for the next slide
         * @param userInitiated (Optional) Flag indicating if the transition occurred from user input (defaults to false)
         */
        protected transition( newSlideName?: string, tweenOnTransition?: boolean, slideIndexOverride?: number, userInitiated: boolean = false ): void {
            // Don't transition if we're stopped
            if ( !this._isRunning ) {
                return;
            }

            const prevSlide = this._currentSlideEntry;
            const skipTween = ( tweenOnTransition !== undefined ? !tweenOnTransition : undefined );

            // clear any active tweens in case this is called before last transition completed
            this.clearActiveTweens();
            this.resetDelay();
            this.doTweenOut( skipTween );

            // If a specific slide was given, transition to that
            if ( newSlideName !== undefined ) {
                let newSlide: ISlideEntry = ( ArrayUtilities.getNamedElement( this._currentDeck, newSlideName ) as ISlideEntry );
                if ( newSlide !== undefined ) {
                    this._currentSlideEntry = newSlide;
                    this.getNextSlideEntity();
                } else { // Since we couldn't find the given slide, warn and select one by the normal means
                    zenDiagnostics.warn( "SlideShowBehavior: " + this.name + " could not find specified slide " + newSlideName +
                        " in deck " + this._currentDeckName );
                    this.selectNextSlide( slideIndexOverride );
                }
            } else { // Otherwise do a normal selection
                this.selectNextSlide( slideIndexOverride );
            }

            this.doTweenIn( skipTween );

            const transitionData: ISlideShowTransitionOccurredData = {
                prevSlideName: prevSlide?.name,
                newSlideName: this._currentSlideEntry.name,
                userInitiated
            };

            // Send the onTransition messages
            Zen.Message.postPackages( this._config.messages.onTransition, transitionData );

            // Any pending transition is complete
            this._pendingTransition = false;
        }

        /**
         * Callback for start messages
         */
        private onStartMessage( message: Zen.IMessage ): boolean {
            this.start();
            return true;
        }

        /**
         * Callback for stop messages
         */
        private onStopMessage( message: Zen.IMessage ): boolean {
            this.stop();
            return true;
        }

        /**
         * Callback for play message
         */
        private onPlayMessage( message: Zen.IMessage ): boolean {
            this.play();
            return true;
        }

        /**
         * Callback for pause message
         */
        private onPauseMessage( message: Zen.IMessage ): boolean {
            this.pause();
            return true;
        }

        /**
         * Callback for transition messages
         */
        private onTransitionMessage( message: Zen.IMessage ): boolean {
            const data: ISlideShowTransitionData = this.getTransitionData( message );
            this.transition( data.newSlideName, data.tweenOnTransition );
            return true;
        }

        /**
         * Callback for user initiated transition messages
         */
        private onUserInitiatedTransitionMessage( message: Zen.IMessage ): boolean {

            // Find the next slide index (wrapped by deck length), that does not have the
            // "skipOnUserTransition" flag turned on
            let newSlideIndex = this._currentSlideIndex;
            do {
                newSlideIndex = ( newSlideIndex + 1 ) % this._currentDeck.length;
            } while ( this._currentDeck[newSlideIndex].skipOnUserTransition === true );

            this.transition( undefined, this._config.doTweensOnUserInitiatedTransitions, newSlideIndex, true );
            return true;
        }

        /**
         * Callback for change deck messages
         */
        private onChangeDeckMessage( message: IMessage, deckName: string ): boolean {
            // If the current slideshow is running and queue is enabled
            if ( this._isRunning && this._config.useDeckQueue ) {
                // then add it to the queue if not exceeding the max queue size or no max size is defined
                if ( this._config.maxQueueSize === undefined || this._deckQueue.length < this._config.maxQueueSize ) {
                    this._deckQueue.push( deckName );
                }

                return true;
            }

            // Continue and crossfade between decks
            const data: ISlideShowTransitionData = this.getTransitionData( message );
            this.changeDeck( deckName, false, data.newSlideName, data.tweenOnTransition );
            return true;
        }

        /**
         * Returns transition data used for slideshow transition.
         * @param message Message parcel can either be a string representing the name of the slide to transition to,
         * or it can be in the shape of ISlideShowTransitionData
         */
        private getTransitionData( message: IMessage ): ISlideShowTransitionData {
            let data: ISlideShowTransitionData = {};
            let slide: string = ( typeof message.parcel === "string" ? message.parcel : undefined );
            let tween: boolean;

            // Determine if parcel is in shape of ISlideShowTransitionData
            if ( slide === undefined ) {
                slide = message.parcel?.newSlideName;
                tween = message.parcel?.tweenOnTransition;
            }

            data.newSlideName = slide;
            data.tweenOnTransition = tween;

            return data;
        }

        /**
         * Resets the transition delay
         */
        private resetDelay(): void {
            // Skip if no delay is configured
            if ( this._config.transitionDelay === undefined ) {
                return;
            }

            const transitionDelay = this._config.transitionDelay.getValue();

            // If 2 numbers were configured, get a random delay in range
            if ( Array.isArray( transitionDelay ) ) {
                this._transitionDelay = NumberUtilities.getRandomNumber( transitionDelay[0], transitionDelay[1] );
            } else { // Otherwise set to the fixed value
                this._transitionDelay = transitionDelay;
            }
        }

        /**
         * Executes the tween in transition
         */
        private doTweenIn( skip?: boolean ): void {
            // If the current slide is blank, do nothing
            if ( this._currentSlideEntity === undefined ) {
                return;
            }

            // Make sure the new slide is visible
            this._currentSlideEntity.isVisible = true;

            // Create intro tween with data from config
            const tween: Tween = Tween.fromJson( this._currentSlideEntity, this._config.introTweenConfig );

            if ( skip ) {
                tween.seek( 1 );
            } else {
                this._activeTweens.push( tween );
            }
        }

        /**
         * Executes the tween out transition
         */
        private doTweenOut( skip?: boolean ): void {
            // If the current slide is blank, do nothing
            if ( this._currentSlideEntity === undefined ) {
                return;
            }

            // Create outro tween with data from config
            const tween: Tween = Tween.fromJson( this._currentSlideEntity, this._config.outroTweenConfig );

            if ( skip ) {
                tween.seek( 1 );
            } else {
                this._activeTweens.push( tween );
            }
        }

        /**
         * Searches up through the game object hierarchy looking for a reference to what level it is in.
         * Objects in the ui may not have a direct reference, so this search is needed.
         * @returns A level reference or undefined
         */
        private getLevelFromHierarchy(): ILevel {
            let searchObject = this.owningGameObject;
            let level = searchObject.level;
            let parent = searchObject.getParent();

            while ( !level && parent ) {
                searchObject = parent;
                level = searchObject.level;
                parent = searchObject.getParent();
            }

            return level;
        }
    }
}