module Game {

    /**
     * Represents the shape of each entry that may be passed in the below dictionary.
     */
    interface ITweenItemsEntry {

        /**
         * The item IDs the tween in this entry should target.
         * If this doesn't exist, it will apply to any item ID.
         */
        itemIds?: string[];

        /**
         * The tween to trigger on items with the listed item IDs
         * (or with any item ID if itemIds isn't configured).
         */
        tween: Zen.TweenConfig;
    }

    /**
     * Represents the shape of entries that may be passed for each tween.
     */
    interface ITweenItemsEntryDictionary {

        /**
         * Describes how items should be tweened when a new bonus starts.
         * Not called for refresh cases.
         */
        onStart: ITweenItemsEntry[];

        /**
         * Describes how items should be tweened when resuming into an in-progress bonus.
         */
        onResume: ITweenItemsEntry[];

        /**
         * Describes how items should be tweened when a bonus activates.
         */
        onActivate: ITweenItemsEntry[];

        /**
         * Describes how items should be tweened when selected for picking. Triggered before the server response returns confirming the pick result.
         */
        onPrePick: ITweenItemsEntry[];

        /**
         * Describes how items should be tweened when resolving after being picked, after the server response returns confirming the pick result.
         */
        onPick: ITweenItemsEntry[];

        /**
         * Describes how items should be tweened when the pick bonus resets.
         */
        onReset: ITweenItemsEntry[];
    }

    /**
     * A pick bonus handler which listens for pick bonus events and triggers configured tweens on items based on their item ID.
     */
    export class TweenItemsPickHandler extends Zen.BaseSubscribable implements Zen.PickBonus.IPickBonusPickHandler {

        private _tweenItemEntries: ITweenItemsEntryDictionary = {
            onStart: [],
            onResume: [],
            onActivate: [],
            onPrePick: [],
            onPick: [],
            onReset: [],
        };

        /**
         * The handler emits from this signal instance after it finishes handling each pick.
         * The manager considers a pick to be done once all handlers emit from their respective signals to indicate completion.
         */
        public onPickHandlingComplete: Zen.BaseSignal = new Zen.BaseSignal();

        /**
         * The type name used to stand up an instance of this pick handler from configuration.
         */
        public type: string = "tweenItemsOnPick";

        /**
         * Triggered when parameters from config should be applied to this pick handler.
         * @param params The parameters from config to apply to this object.
         */
        public applyParams( params: any ): void {
            Zen.assertExists( params.tweenItemEntries, "tweenItemEntries" );
            const validKeys = ( Object.keys( this._tweenItemEntries ) as ( keyof ITweenItemsEntryDictionary )[] );

            for ( const key of validKeys ) {
                for ( const entry of ( params.tweenItemEntries[key] ?? [] ) ) {
                    this._tweenItemEntries[key].push( {
                        itemIds: entry.itemIds,
                        tween: new Zen.TweenConfig( entry.tween )
                    } );
                }
            }
        }

        /**
         * Called by pick managers when a new bonus is starting and the pick items have been generated.
         * @param items The items for this pick bonus.
         */
        public onStart( items: Zen.PickBonus.PickBonusItem[] ): void {
            if ( !Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_REFRESH ) ) {
                this.applyEntriesToItems( this._tweenItemEntries.onStart, items );
            }
        }

        /**
         * Called by pick managers when a new pick bonus is first activated.
         * @param items The items which are a part of the activating pick bonus.
         */
        public onActivate( items: Zen.PickBonus.PickBonusItem[] ): void {
            if ( Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_REFRESH ) ) {
                this.applyEntriesToItems( this._tweenItemEntries.onResume, items );
            } else {
                this.applyEntriesToItems( this._tweenItemEntries.onActivate, items );
            }
        }

        /**
         * Called by pick managers when one of their items should be reset to its default, unselected state.
         * This is called both after each pick bonus completes and when starting the first pick bonus of a session.
         * @param item The item whose state should be reset.
         */
        public onReset( item: Zen.PickBonus.PickBonusItem ): void {
            this.applyEntriesToItems( this._tweenItemEntries.onReset, [item] );
        }

        /**
         * Called by pick managers when one of their items is selected for pick, right before the pick request is sent.
         * @param item The game object representing the item that was selected to be picked.
         */
        public onPrePick( item: Zen.PickBonus.PickBonusItem ): void {
            this.applyEntriesToItems( this._tweenItemEntries.onPrePick, [item] );
        }

        /**
         * Called by pick managers when one of their items is successfully picked, after the server response comes in.
         * @param item The game object representing the item that was successfully picked.
         * @param pick The resulting pick data, parsed from the server response.
         * @param immediate (Optional) Whether or not to immediately snap to the picked state on the target item.
         *  This will be 'true' on refresh. The way in which this is utilized is up to each pick handler.
         */
        public onPick( item: Zen.PickBonus.PickBonusItem, pick: Zen.Slots.IBonusPick, immediate?: boolean ): void {
            this.applyEntriesToItems( this._tweenItemEntries.onPick, [item] );
            this.onPickHandlingComplete.emit();
        }

        private applyEntriesToItems( entries: ITweenItemsEntry[], items: Zen.PickBonus.PickBonusItem[] ): void {
            for ( const item of items ) {
                const matchingEntry = Zen.ArrayUtilities.find( entries, ( e ) =>
                    !Zen.Utilities.exists( e.itemIds ) || Zen.ArrayUtilities.contains( e.itemIds, item.itemId )
                );

                if ( matchingEntry ) {
                    Zen.Tween.fromJson( item, matchingEntry.tween );
                }
            }
        }
    }

    Zen.Factory.register( TweenItemsPickHandler, "tweenItemsOnPick" );
}
