namespace Zen.PickBonus {

    /** The type used to store animations mapped to component names */
    type ComponentAnimationDictionary = Zen.Dictionary<string[]>;

    /**
     * A pick bonus handler which plays animations on the target object.
     */
    export class PickBonusAnimatedPickHandler implements IPickBonusPickHandler {

        /**
         * The string type used to denote via config that this pick handler type should be used.
         */
        public type: string = "animatedPickHandler";

        /**
         * The signal that will be emitted from when this handler completes.
         */
        public onPickHandlingComplete: Zen.BaseSignal;

        /**
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations they should play when the item is reset on init or after a bonus completes.
         */
        public resetAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations items should play when the item is hovered while unselected.
         */
        public unselectedOverAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations items should play when the item is hovered while unselected.
         */
        public selectedOverAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations items should play when hovering off of the pick item while it is unselected.
         */
        public unselectedOutAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations items should play when hovering off of the pick item while it is unselected.
         */
        public selectedOutAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations items should play when the item is pressed while unselected.
         */
        public unselectedDownAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations items should play when the item is pressed while unselected.
         */
        public selectedDownAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations items should play when the item is selected for pick.
         */
        public prePickAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations items should play when the item is successfully picked.
         */
        public postPickAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations items should play when refreshing into a bonus where the item was already picked.
         */
        public pickedItemRefreshAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick items, each
         * mapped to the animations items should play when the pick bonus completes and the item was a winning item.
         * 
         * At the moment this is assumed to be the item(s) whose main result ID had the most associated picks.
         */
        public onCompleteWinAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick item
         * mapped to the animations it should play when the pick bonus completes and the item was an unselected losing item.
         *
         * At the moment this is assumed to be the item(s) whose main result ID did not have the most associated picks.
         */
        public unselectedOnCompleteNonWinAnimations: ComponentAnimationDictionary = {};

        /** 
         * Names of components implementing {@link Zen.IAnimationComponent} attached to the pick item
         * mapped to the animations it should play when the pick bonus completes and the item was a selected losing item.
         *
         * At the moment this is assumed to be the item(s) whose main result ID did not have the most associated picks.
         */
        public selectedOnCompleteNonWinAnimations: ComponentAnimationDictionary = {};

        /**
         * Constructs a new instance of this pick item handler. This is a factory product and as such configurable
         * properties must be passed via {@link applyParams}.
         */
        public constructor() {
            this.onPickHandlingComplete = new Zen.BaseSignal();
        }

        /**
         * Called by the pick manager when an item should be reset to its default, unselected state.
         * @param item The item whose state should be set.
         */
        public onReset( item: PickBonusItem ): void {
            this.playComponentAnimations( item, this.resetAnimations );
        }

        /**
         * Callback for when a pick bonus item is hovered over.
         * @param item The item which was hovered over.
         */
        public onOver( item: PickBonusItem ): void {
            this.playComponentAnimations(
                item,
                ( item.state === PickBonusItemState.UNSELECTED ? this.unselectedOverAnimations : this.selectedOverAnimations )
            );
        }

        /**
         * Callback for when a pick bonus item is hovered over.
         * @param item The item which was hovered over.
         */
        public onOut( item: PickBonusItem ): void {
            this.playComponentAnimations(
                item,
                ( item.state === PickBonusItemState.UNSELECTED ? this.unselectedOutAnimations : this.selectedOutAnimations )
            );
        }

        /**
         * Callback for when a pick bonus item is pressed. This does not necessarily mean the item has or will be
         * actually selected for pick, and will equally be called for already picked items.
         * @param item The item which was pressed.
         */
        public onDown( item: PickBonusItem ): void {
            this.playComponentAnimations(
                item,
                ( item.state === PickBonusItemState.UNSELECTED ? this.unselectedDownAnimations : this.selectedDownAnimations )
            );
        }

        /**
         * Called by the pick manager when an item is selected for pick, right before the pick request is sent.
         * @param item The game object representing the item that was selected to be picked.
         */
        public onPrePick( item: PickBonusItem ): void {
            this.playComponentAnimations( item, this.prePickAnimations );
        }

        /**
         * Called by the pick manager when an item is successfully picked, after the server response comes in.
         * @param item The game object representing the item that was successfully picked.
         * @param pick The resulting pick data, parsed from the server response.
         * @param immediate (Optional) True if the pick should occur "immediately". Used in refresh scenarios.
         */
        public onPick( item: PickBonusItem, pick: Zen.Slots.IBonusPick, immediate?: boolean ): void {
            const animationsToPlay = ( immediate && this.pickedItemRefreshAnimations ) ? this.pickedItemRefreshAnimations : this.postPickAnimations;
            this.playComponentAnimations( item, animationsToPlay );
            this.onPickHandlingComplete.emit();
        }

        /**
         * Called by the pick manager when the pick bonus is complete.
         * @param pickItems The item which were a part of the completing pick bonus.
         */
        public onComplete( pickItems: PickBonusItem[] ): void {
            const bonusGame = Zen.DataManager.getValue<Zen.Slots.IBonusGame>( Zen.Slots.BonusGameData.CURRENT_GAME );
            const picksByID: Zen.Dictionary<string[]> = {};

            // Determine the number of picks per ID and which item result ID had the most picks associated with it.
            let resultIDWithMostPicks: string;
            for ( const pickedItem of bonusGame.picks ) {
                const resultID = pickedItem.results[0].id;

                if ( picksByID[resultID] === undefined ) {
                    picksByID[resultID] = [];
                }
                picksByID[resultID].push( pickedItem.id );

                if ( resultIDWithMostPicks === undefined ) {
                    resultIDWithMostPicks = resultID;
                } else if ( picksByID[resultID].length > picksByID[resultIDWithMostPicks].length ) {
                    resultIDWithMostPicks = resultID;
                }
            }

            // Filter down to the item-specific IDs of winning items based on if their main result ID was
            // the one determined to have had the most associated picks.
            const winningItemIDs = bonusGame.picks.
                filter(
                    ( pick ) => pick.results[0].id === resultIDWithMostPicks
                ).map(
                    ( pick ) => pick.id
                );

            // Play win or non-win animations on each pick item.
            for ( const pickItem of pickItems ) {
                if ( winningItemIDs.indexOf( pickItem.itemId ) >= 0 ) {
                    this.playComponentAnimations( pickItem, this.onCompleteWinAnimations );
                } else if ( pickItem.state === PickBonusItemState.UNSELECTED ) {
                    this.playComponentAnimations( pickItem, this.unselectedOnCompleteNonWinAnimations );
                } else {
                    this.playComponentAnimations( pickItem, this.selectedOnCompleteNonWinAnimations );
                }
            }
        }

        /**
         * Loads the settings from the provided config into this object.
         * @param params The config to populate from.
         */
        public applyParams( params: any ): void {
            this.resetAnimations = params.resetAnimations;

            this.unselectedOverAnimations = params.unselectedOverAnimations;
            this.selectedOverAnimations = params.selectedOverAnimations;

            this.unselectedOutAnimations = params.unselectedOutAnimations;
            this.selectedOutAnimations = params.selectedOutAnimations;

            this.unselectedDownAnimations = params.unselectedDownAnimations;
            this.selectedDownAnimations = params.selectedDownAnimations;

            this.prePickAnimations = params.prePickAnimations;
            this.postPickAnimations = params.postPickAnimations;
            this.pickedItemRefreshAnimations = params.pickedItemRefreshAnimations;

            this.onCompleteWinAnimations = params.onCompleteWinAnimations;
            this.unselectedOnCompleteNonWinAnimations = params.unselectedOnCompleteNonWinAnimations;
            this.selectedOnCompleteNonWinAnimations = params.selectedOnCompleteNonWinAnimations;
        }

        /**
         * Plays animations on the target pick item based on the provided dictionary.
         * @param animations A mapping of component names to the animations they should play.
         */
        protected playComponentAnimations( item: PickBonusItem, animations: ComponentAnimationDictionary ): void {
            if ( !Zen.Utilities.exists( animations ) ) {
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

    Zen.Factory.register( PickBonusAnimatedPickHandler, "animatedPickHandler" );
}