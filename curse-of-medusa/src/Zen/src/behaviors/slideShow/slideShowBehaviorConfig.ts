module Zen {
    /**
     * The data shape of the messages field in the SlideShowBehavior.
     */
    export interface ISlideShowBehaviorMessages {

        /**
         * Starts the slide show presentation
         */
        start: string[];

        /**
         * Stops the slide show presentation
         */
        stop: string[];

        /**
         * Plays the slide show timer
         */
        play: string[];

        /**
         * Pauses the slide show timer
         */
        pause: string[];

        /**
         * Causes a transition to the next slide
         */
        transition: string[];

        /**
         * Causes a transition (from user initiation) to the next slide index,
         * but skips any slides that were tagged with the optional skipOnUserTransition flag
         */
        userInitiatedTransition: string[];

        /**
         * The messages that will trigger a swap to each slide deck
         */
        changeDeck: Dictionary<string[]>;

        /**
         * Sent when a transition occurs
         */
        onTransition: MessagePackage[];
    }

    /**
     * The data shape of a slide entry
     */
    export interface ISlideEntry extends Zen.IWeightedElement, Zen.INamed {

        /**
         * (Optional) Flag that will skip slide if a transition event occurs from user interaction
         */
        skipOnUserTransition?: boolean;
    }

    /**
     * Represents the configuration for an instance of the SlideShowBehavior class.
     */
    export class SlideShowBehaviorConfig extends BaseBehaviorConfig {

        /** The default options for a slide entry */
        public static readonly DEFAULT_SLIDE_OPTIONS: ISlideEntry = {
            name: SlideShowBehavior.BLANK_SLIDE_NAME,
            weight: 1.0,
            skipOnUserTransition: false
        };

        /** The collections of message codes to respond to */
        public messages: ISlideShowBehaviorMessages = {
            start: [],
            stop: [],
            play: [],
            pause: [],
            transition: [],
            userInitiatedTransition: [],
            onTransition: [],
            changeDeck: {}
        };

        /** The arrays of DisplayComponent names that make up each slide deck.
         * The first deck will be used as the default.
         */
        public slideDecks: Dictionary<ISlideEntry[]> = {};

        /**
         * The initial slide deck to use when the behavior initializes.
         * If left undefined, the first deck will be used.
         */
        public initialDeck: DynamicConfigValue<string>;

        /**
         * The index of the initial slide within the deck to use. Overrides the first slide in the case of random selection.
         */
        public initialSlideIndex: number;

        /** The delay between slide transitions.
         * If this is an array of 2 values, a random delay will be chosen within that range.
         * Can be excluded to use only transition messages.
         */
        public transitionDelay: Zen.DynamicConfigValue<number | [number, number]>;

        /**
         * Whether to randomize the order in which the slides are displayed.
         * Defaults to true.
         * The same slide will never be selected twice in a row.
         */
        public useRandomOrder: boolean = true;

        /** The tween configuration for the intro for each slide transition. */
        public introTweenConfig: ITweenConfig;

        /** The tween configuration for the outro for each slide transition. */
        public outroTweenConfig: ITweenConfig;

        /** Whether to play the intro tween when the slide show is started.
         * Defaults to false.
         */
        public doIntroOnStart: boolean = false;

        /** Whether to play the outro tween when the slide show is stopped
         * Defaults to false.
         */
        public doOutroOnStop: boolean = false;

        /**
         * Whether to continue the timer while paused.
         * If the timer elapses while paused, a transition will happen the next time play is called.
         * Defaults to false.
         */
        public continueTimerWhilePaused: boolean = false;

        /**
         * Whether to transition whenever a deck is changed
         */
        public doTransitionOnDeckChange: boolean = true;

        /** Whether to start the slide show automatically on load
         * Defaults to false
         */
        public autoplay: boolean = false;

        /**
         * Whether the slideshow should restart or not
         */
        public loop: boolean = true;

        /**
         * Enables the slideshow to queue requested decks
         * Note: Will not work if looping is enabled on the slideshow
         */
        public useDeckQueue: boolean = false;

        /**
         * Max size the queue will grow before no longer accepting more messages
         */
        public maxQueueSize: number;

        /**
         * Whether to allow to transition to the start of the currently playing deck
         */
        public canTransitionToSameDeck: boolean = false;

        /**
         * Whether to tween on user initiated transitions
         * Defaults to true
         */
         public doTweensOnUserInitiatedTransitions: boolean = true;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.messages ) ) {
                this.messages = jsonConfiguration.messages;

                // initialize the output messages as MessagePackages
                this.messages.onTransition = MessagePackage.fromJsonArray( this.messages.onTransition, this.defaultPostType );
            }

            // Standardize the ambiguously-typed slide configs to conform to the interface
            if ( Utilities.exists( jsonConfiguration.slideDecks ) ) {
                this.slideDecks = this.standardizeSlideEntries( jsonConfiguration.slideDecks );
            } else {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "slideDecks" );
            }

            this.initialDeck = new DynamicConfigValue<string>( jsonConfiguration.initialDeck );

            if ( Utilities.exists( jsonConfiguration.initialSlideIndex ) ) {
                this.initialSlideIndex = jsonConfiguration.initialSlideIndex;
            }

            if ( Utilities.exists( jsonConfiguration.transitionDelay ) ) {
                this.transitionDelay = new DynamicConfigValue( jsonConfiguration.transitionDelay );
            }

            // If the delay is not the proper sized tuple, clear it
            if ( Array.isArray( this.transitionDelay ) && this.transitionDelay.length !== 2 ) {
                this.transitionDelay = undefined;
            }

            if ( this.transitionDelay === undefined && !Utilities.existsAny( this.messages.transition ) ) {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "transitionDelay",
                    "Slide show must have at least one transition type, whether transitionDelay or messages.transition" );
            }

            if ( Utilities.exists( jsonConfiguration.useRandomOrder ) ) {
                this.useRandomOrder = jsonConfiguration.useRandomOrder;
            }

            if ( Utilities.exists( jsonConfiguration.introTweenConfig ) ) {
                this.introTweenConfig = new TweenConfig( jsonConfiguration.introTweenConfig );
            } else {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "introTweenConfig" );
            }

            if ( Utilities.exists( jsonConfiguration.outroTweenConfig ) ) {
                this.outroTweenConfig = new TweenConfig( jsonConfiguration.outroTweenConfig );
            } else {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "outroTweenConfig" );
            }

            if ( Utilities.exists( jsonConfiguration.doIntroOnStart ) ) {
                this.doIntroOnStart = jsonConfiguration.doIntroOnStart;
            }

            if ( Utilities.exists( jsonConfiguration.doOutroOnStop ) ) {
                this.doOutroOnStop = jsonConfiguration.doOutroOnStop;
            }

            if ( Utilities.exists( jsonConfiguration.continueTimerWhilePaused ) ) {
                this.continueTimerWhilePaused = jsonConfiguration.continueTimerWhilePaused;
            }

            if ( Utilities.exists( jsonConfiguration.doTransitionOnDeckChange ) ) {
                this.doTransitionOnDeckChange = jsonConfiguration.doTransitionOnDeckChange;
            }

            if ( Utilities.exists( jsonConfiguration.autoplay ) ) {
                this.autoplay = jsonConfiguration.autoplay;
            }

            if ( Utilities.exists( jsonConfiguration.loop ) ) {
                this.loop = jsonConfiguration.loop;
            }

            if ( Utilities.exists( jsonConfiguration.useDeckQueue ) ) {
                this.useDeckQueue = jsonConfiguration.useDeckQueue;

                if ( this.useDeckQueue && this.loop ) {
                    zenDiagnostics.error( "Deck queues are not compatible with loops. The deck queue will never advance.", this );
                }
            }

            if ( Utilities.exists( jsonConfiguration.maxQueueSize ) ) {
                this.maxQueueSize = jsonConfiguration.maxQueueSize;

                if ( this.useDeckQueue === undefined || this.useDeckQueue === false ) {
                    zenDiagnostics.warn( "WARNING: Attempting to set maxQueueSize while useDeckQueue is not enabled.", this );
                }
            }

            if ( Utilities.exists( jsonConfiguration.canTransitionToSameDeck ) ) {
                this.canTransitionToSameDeck = jsonConfiguration.canTransitionToSameDeck;
            }

            this.retrieveOptionalField( jsonConfiguration, "doTweensOnUserInitiatedTransitions" );
        }

        /**
         * Converts all given slide decks to contain standardized ISlideEntry contents.
         * @param decks The collection of decks to be standardized. The original collection will not be altered.
         * @returns The now standardized collection of decks.
         */
        private standardizeSlideEntries( decks: Dictionary<string[] | ISlideEntry[]> ): Dictionary<ISlideEntry[]> {
            let standardDecks: Dictionary<ISlideEntry[]> = {};
            let deckNames: string[] = Object.keys( decks );
            // Iterate through each deck to standardize the slides
            for ( const name of deckNames ) {
                let deck: string[] | ISlideEntry[] = decks[name];
                let standardDeck: ISlideEntry[] = [];

                // Iterate through the slides in this deck
                for ( const slide of deck ) {
                    // Start with the default slide options
                    let standardSlide: ISlideEntry = ObjectUtilities.clone( SlideShowBehaviorConfig.DEFAULT_SLIDE_OPTIONS );

                    // If the slide is defined as a simple string name, wrap it in an object with the default options
                    if ( typeof slide === "string" ) {
                        standardSlide.name = slide;
                    } else if ( !ObjectUtilities.isObject( slide ) ) { // If it's neither a string nor an object, it's invalid. Skip it.
                        zenDiagnostics.error( "Invalid slide configured within deck " + name + ". Slide must be a string or slide entry object." );
                        continue;
                    } else { // Otherwise merge this slide against the default
                        standardSlide = ( ObjectUtilities.shallowMerge( SlideShowBehaviorConfig.DEFAULT_SLIDE_OPTIONS, slide ) as ISlideEntry );
                    }

                    // Add the standardized slide to the final deck
                    standardDeck.push( standardSlide );
                }
                // Add the now standardized deck to the collection
                standardDecks[name] = standardDeck;
            }

            return standardDecks;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( SlideShowBehaviorConfig, SlideShowBehavior, "slideShow" ) );
}