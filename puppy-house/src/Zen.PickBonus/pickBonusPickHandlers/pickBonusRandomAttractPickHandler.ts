namespace Zen.PickBonus {

    /** The type used to store animations mapped to component names */
    type ComponentAnimationDictionary = Zen.Dictionary<string[]>;

    /**
     * A pick bonus handler which tracks periods where the game is waiting for player input, and also tracks
     * which picks are still selectable, and randomly plays attracts on those items.
     */
    export class PickBonusRandomAttractPickHandler implements IPickBonusPickHandler {
        private _allowAttracts: boolean = false;
        private _attractableItems: Zen.Dictionary<PickBonusItem> = {};
        private _attractHistory: string[] = [];

        /**
         * The string type used to denote via config that this pick handler type should be used.
         */
        public type: string = "randomAttractPickHandler";

        /**
         * The signal that will be emitted from when this handler completes.
         */
        public onPickHandlingComplete: Zen.BaseSignal;

        /**
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations they should play when an item is randomly chosen to attract.
         */
        public attractAnimations: ComponentAnimationDictionary = {};

        /**
         * Minimum seconds to delay after triggering a pick item to attract before triggering another pick
         * item to attract.  Each delay between attracts is randomly chosen between this value and the max.
         */
        public minTimeBetweenAttracts: number;

        /**
         * Maximum seconds to delay after triggering a pick item to attract before triggering another pick
         * item to attract.  Each delay between attracts is randomly chosen between this value and the min.
         */
        public maxTimeBetweenAttracts: number;

        /**
         * (Optional) Minimum seconds to delay between attracts when there are zero selectable picks remaining.
         * This value is linear interpolated toward as the pool of available picks diminishes.  When not defined
         * the minTimeBetweenAttracts is used regardless of the number of available items to attract.
         */
        public scaledMinTimeForLessItems: number = -1;

        /**
         * (Optional) Maximum seconds to delay between attracts when there are zero selectable picks remaining.
         * This value is linear interpolated toward as the pool of available picks diminishes.  When not defined
         * the maxTimeBetweenAttracts is used regardless of the number of available items to attract.
         */
        public scaledMaxTimeForLessItems: number = -1;

        /**
         * (Optional) The number of other picks which should attract before a previously attracted pick plays
         * its attract again.  The effective count between repeats is capped by the actualy number of
         * available items so that attracting does not stop altogether once too many items have been
         * selected.  When not defined, the default value is 1.
         */
        public iterationsBeforeRepeats: number = 1;

        /**
         * (Optional) When TRUE, iterationsBeforeRepeats is ignored and after each attract delay elapses then
         * all available pick items attract in sync.  When FALSE, a single available pick item is chosen after
         * each attract delay elapses.  The default value is false.
         */
        public attractAllAtOnce: boolean;

        /**
         * Constructs a new instance of this pick item handler. This is a factory product and as such configurable
         * properties must be passed via {@link applyParams}.
         */
        public constructor() {
            this.onPickHandlingComplete = new Zen.BaseSignal();
        }

        /**
         * Called by the pick manager when a new pick bonus is first activated.
         * @param pickItems The items which are a part of the activating pick bonus.
         */
        public onActivate( pickItems: PickBonusItem[] ): void {
            this._attractableItems = {};
            this._attractHistory.length = 0;

            // Populate the items to be attracted
            for ( const item of pickItems ) {
                if ( item.state === PickBonusItemState.UNSELECTED ) {
                    this._attractableItems[item.itemId] = item;
                } else {
                    this._attractableItems[item.itemId] = null;
                }
            }

            // Set after building the available picks list for proper duration calculations
            this.allowAttracts( true );
        }

        /**
         * Called by the pick manager when an item should be reset to its default, unselected state.
         * @param item The item whose state should be set.
         */
        public onReset( item: PickBonusItem ): void {
            // Intentionally blank
        }

        /**
         * Callback for when a pick bonus item is hovered over.
         * @param item The item which was hovered over.
         */
        public onOver( item: PickBonusItem ): void {
            this._attractableItems[item.itemId] = null;
        }

        /**
         * Callback for when a pick bonus item has changed from being hovered over to not being hovered over.
         * @param item The item which was hovered over.
         */
        public onOut( item: PickBonusItem ): void {
            if ( item.state === PickBonusItemState.UNSELECTED ) {
                this._attractableItems[item.itemId] = item;
            } else {
                this._attractableItems[item.itemId] = null;
            }
        }

        /**
         * Callback for when a pick bonus item is pressed. This does not necessarily mean the item has or will be
         * actually selected for pick, and will equally be called for already picked items.
         * @param item The item which was pressed.
         */
        public onDown( item: PickBonusItem ): void {
            this._attractableItems[item.itemId] = null;
        }

        /**
         * Called by the pick manager when an item is selected for pick, right before the pick request is sent.
         * @param item The game object representing the item that was selected to be picked.
         */
        public onPrePick( item: PickBonusItem ): void {

            // Disable all attracts while waiting for a response
            this.allowAttracts( false );
            this._attractableItems[item.itemId] = null;
        }

        /**
         * Called by the pick manager when an item is successfully picked, after the server response comes in.
         * @param item The game object representing the item that was successfully picked.
         * @param pick The resulting pick data, parsed from the server response.
         */
        public onPick( item: PickBonusItem, pick: Zen.Slots.IBonusPick ): void {

            // Assume more picking is possible and resume attracting
            this.allowAttracts( true );
            this._attractableItems[item.itemId] = null;
            this.onPickHandlingComplete.emit();
        }

        /**
         * Called by the pick manager when the pick bonus is complete.
         * @param pickItems The item which were a part of the completing pick bonus.
         */
        public onComplete( pickItems: PickBonusItem[] ): void {
            this.allowAttracts( false );
            this._attractableItems = {};
            this._attractHistory.length = 0;
        }

        /**
         * Loads the settings from the provided config into this object.
         * @param params The config to populate from.
         */
        public applyParams( params: any ): void {
            this.attractAnimations = params.attractAnimations;

            this.minTimeBetweenAttracts = parseFloat( params.minTimeBetweenAttracts );
            Zen.assert( isFinite( this.minTimeBetweenAttracts ),
                `randomAttractPickHandler: Invalid minTimeBetweenAttracts: ${params.minTimeBetweenAttracts}.` );

            this.maxTimeBetweenAttracts = parseFloat( params.maxTimeBetweenAttracts );
            Zen.assert( isFinite( this.maxTimeBetweenAttracts ),
                `randomAttractPickHandler: Invalid maxTimeBetweenAttracts: ${params.maxTimeBetweenAttracts}.` );

            const scaledMinTimeForLessItems = parseFloat( params.scaledMinTimeForLessItems );
            if ( isFinite( scaledMinTimeForLessItems ) ) {
                this.scaledMinTimeForLessItems = scaledMinTimeForLessItems;
            }

            const scaledMaxTimeForLessItems = parseFloat( params.scaledMaxTimeForLessItems );
            if ( isFinite( scaledMaxTimeForLessItems ) ) {
                this.scaledMaxTimeForLessItems = scaledMaxTimeForLessItems;
            }

            const iterationsBeforeRepeats = params.iterationsBeforeRepeats;
            if ( isFinite( iterationsBeforeRepeats ) ) {
                this.iterationsBeforeRepeats = iterationsBeforeRepeats;
            }

            this.attractAllAtOnce = Boolean( params.attractAllAtOnce );
        }

        /**
         * Kicks off the inter-attract timer or kills it, depending on the value passed in.
         * @param value
         */
        protected allowAttracts( value: boolean ) {
            if ( this._allowAttracts !== value ) {
                this._allowAttracts = value;

                if ( value ) {
                    this.startAttractTimer();
                } else {
                    Zen.TimerManager.stopTimer( this.type );
                }
            }
        }

        /**
         * Calculates the proper duration within a range, as configured, and then starts the timer
         * to trigger the next attract.
         */
        protected startAttractTimer(): void {
            const duration = this.determineDuration();
            Zen.TimerManager.startTimer( this.type, duration, this.onAttractTimeout.bind( this ) );
        }

        /**
         * Evaluates the configuration and calculates a delay randomly between a min and max range.
         * Through configuration, the min and max range may change based on the ratio of attractable
         * picks to total picks.
         */
        protected determineDuration(): number {
            let minTime = this.minTimeBetweenAttracts;
            let maxTime = this.maxTimeBetweenAttracts;

            // Skip unnecessary calculations if not scaling the range by availability ratio
            if ( this.scaledMinTimeForLessItems >= 0 || this.scaledMaxTimeForLessItems >= 0 ) {
                const itemIds = Object.keys( this._attractableItems );
                const numTotalItems = Math.max( itemIds.length, 1 );
                const attractableItemIds = itemIds.filter( ( itemId: string ) => Zen.Utilities.exists( this._attractableItems[itemId] ) );
                const numAttractableItems = attractableItemIds.length;
                const scale = 1 - ( numAttractableItems / numTotalItems );

                // Scale the delay min range linearly, if a target was defined
                if ( this.scaledMinTimeForLessItems >= 0 ) {
                    const delta = this.scaledMinTimeForLessItems - minTime;
                    minTime += delta * scale;
                }

                // Scale the delay max range linearly, if a target was defined
                if ( this.scaledMaxTimeForLessItems >= 0 ) {
                    const delta = this.scaledMaxTimeForLessItems - maxTime;
                    maxTime += delta * scale;
                }
            }

            // Calculate a random value within the min to max delay range
            return Zen.NumberUtilities.getRandomNumber( minTime, maxTime );
        }

        /**
         * Handler for each time the attract timer elapses.  This triggers zero or more pick items to
         * attract and then starts a new delay timer, unless attracting has become disabled.
         */
        protected onAttractTimeout(): void {

            // A timer completing does not actually remove itself from the manager... <.<
            Zen.TimerManager.stopTimer( this.type );

            if ( this._allowAttracts ) {
                if ( this.attractAllAtOnce ) {
                    this.playSynchronizedAttract();
                } else {
                    this.playRandomAttract();
                }
                this.startAttractTimer();
            }
        }

        /**
         * Iterate all attractable items and play their attract animations.  Since all items are triggered
         * at the same time, they will play in sync with each other.
         */
        protected playSynchronizedAttract(): void {
            for ( const itemId of Object.keys( this._attractableItems ) ) {
                this.playComponentAnimations( this._attractableItems[itemId], this.attractAnimations );
            }
        }

        /**
         * Pick a random pick item that meets availability conditions and trigger that one item to play its
         * attract animation.
         */
        protected playRandomAttract(): void {
            const item = this.getNextRandomItem();
            this.playComponentAnimations( item, this.attractAnimations );
        }

        /**
         * Filters the attractable items list by the proper number of most recently selected items and
         * randomly returns one.
         */
        protected getNextRandomItem(): PickBonusItem {
            const itemIds = Object.keys( this._attractableItems );
            const attractableItemIds = itemIds.filter( ( itemId: string ) => Zen.Utilities.exists( this._attractableItems[itemId] ) );

            if ( attractableItemIds.length === 0 ) {
                return null;
            }

            // The maximum depth is 1 less than the number of items available
            // Protect against going negative because of how slice works
            const historyDepth = Math.max( Math.min( this.iterationsBeforeRepeats, attractableItemIds.length - 1 ), 0 );

            // Grab the most recent `historyDepth` IDs added to the history (the end elements)
            const effectiveHistory = this._attractHistory.slice( -historyDepth );

            // Remove IDs which appear in the effectiveHistory
            const selectableItemIds = attractableItemIds.filter( ( itemId: string ) => effectiveHistory.indexOf( itemId ) < 0 );

            // Select a random ID from the final subset
            const randomIndex = Zen.NumberUtilities.getRandomInt( 0, selectableItemIds.length - 1 );
            const randomItemId = selectableItemIds[randomIndex];

            // Update the history
            this._attractHistory.push( randomItemId );
            while ( this._attractHistory.length > this.iterationsBeforeRepeats ) {
                this._attractHistory.shift();
            }

            return this._attractableItems[randomItemId];
        }

        /**
         * Plays animations on the target pick item based on the provided dictionary.
         * @param animations A mapping of component names to the animations they should play.
         */
        protected playComponentAnimations( item: PickBonusItem, animations: ComponentAnimationDictionary ): void {
            if ( !Zen.Utilities.exists( item ) || !Zen.Utilities.exists( animations ) ) {
                return;
            }

            for ( const componentName of Object.keys( animations ) ) {

                // Get a reference to the component on the given item, skipping if it's not present.
                const component = item.getComponentByName<Zen.IAnimationComponent>( componentName );
                if ( component === undefined ) {
                    continue;
                }

                for ( const animation of animations[componentName] ) {
                    component.findAndPlay( animation );
                }
            }
        }
    }

    Zen.Factory.register( PickBonusRandomAttractPickHandler, "randomAttractPickHandler" );
}