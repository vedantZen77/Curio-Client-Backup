namespace Zen.PickBonus {

    /**
     * Represents the data shape of a parcel sent out with the analytics info at the end of a pick bonus.
     */
    interface IPickBonusAnalyticsData {

        /**
         * Represents the number of picks made manually during this bonus session.
         */
        numberOfManualPicks: number;

        /**
         * Represents the number of picks made via autopick during this bonus session.
         */
        numberOfAutoPicks: number;

        /**
         * Represents whether or not a refresh occurred during this session after picks were already made.
         * 
         * This indicates that the data is "dirty" because autopick is an entirely client-side feature, so
         * a refresh will have caused data about the previous picks to be lost for this bonus session.
         */
        containedRefresh: boolean;
    }

    /**
     * A pick bonus handler which tracks picks and sends out analytics data when the bonus completes.
     */
    export class PickBonusAnalyticsPickHandler implements IPickBonusPickHandler {

        private _currentData: IPickBonusAnalyticsData;

        /**
         * The string type used to denote via config that this pick handler type should be used.
         */
        public type: string = "analyticsPickHandler";

        /**
         * The signal that will be emitted from when this handler completes.
         */
        public onPickHandlingComplete: Zen.BaseSignal;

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
            this._currentData = {
                numberOfManualPicks: 0,
                numberOfAutoPicks: 0,
                containedRefresh: false
            };

            // If there were already any selected items upon activation, we're refreshing into
            // an in-progress bonus, so denote that this data contained a refresh.
            for ( const item of pickItems ) {
                if ( item.state === PickBonusItemState.SELECTED ) {
                    this._currentData.containedRefresh = true;
                    break;
                }
            }
        }

        /**
         * Called by the pick manager when an item should be reset to its default, unselected state.
         * @param item The item whose state should be set.
         */
        public onReset( item: PickBonusItem ): void {
        }

        /**
         * Called by the pick manager when an item is selected for pick, right before the pick request is sent.
         * @param item The game object representing the item that was selected to be picked.
         * @param pickMethod The method utilized for picking this item.
         */
        public onPrePick( item: PickBonusItem, pickMethod: PickBonusPickMethod ): void {
            switch ( pickMethod ) {
                case PickBonusPickMethod.MANUAL:
                    ++this._currentData.numberOfManualPicks;
                    break;
                case PickBonusPickMethod.AUTO_PICK:
                    ++this._currentData.numberOfAutoPicks;
                    break;
            }
        }

        /**
         * Called by the pick manager when an item is successfully picked, after the server response comes in.
         * @param item The game object representing the item that was successfully picked.
         * @param pick The resulting pick data, parsed from the server response.
         */
        public onPick( item: PickBonusItem, pick: Zen.Slots.IBonusPick ): void {
            this.onPickHandlingComplete.emit();
        }

        /**
         * Called by the pick manager when the pick bonus is complete.
         * @param pickItems The item which were a part of the completing pick bonus.
         */
        public onComplete( pickItems: PickBonusItem[] ): void {
            Zen.Message.postPriority( PickBonusMessage.BONUS_COMPLETE_ANALYTICS, this._currentData );
        }

        /**
         * Loads the settings from the provided config into this object.
         * @param params The config to populate from.
         */
        public applyParams( params: any ): void {
        }
    }

    Zen.Factory.register( PickBonusAnalyticsPickHandler, "analyticsPickHandler" );
}