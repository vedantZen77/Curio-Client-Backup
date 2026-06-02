namespace Zen.PickBonus {

    /**
     * A specialized object which represents a pickable item in a pick bonus.
     */
    export class PickBonusItem extends Zen.GameObject {

        /**
         * The current state this pick item is in.
         */
        protected _state: PickBonusItemState = PickBonusItemState.UNSELECTED;

        /**
         * The signal which is emitted from when this item's pick state changes.
         */
        public onStateChange: Zen.BaseSignal = new BaseSignal();

        /**
         * The ID of the item in the pick bonus which this object represents.
         * This can theoretically change over the course of multiple bonus triggers.
         */
        public itemId: string;

        /**
         * Generates a new pick bonus item.
         * @param config The config of the pick bonus item.
         */
        public constructor( config: Zen.GameObjectConfig ) {
            super( config );
        }

        /**
         * Returns the current state this pick item is in.
         */
        public get state(): PickBonusItemState {
            return this._state;
        }

        /**
         * Changes the state of this pick bonus item.
         * @param newState The state the pick bonus item should enter.
         */
        public set state( newState: PickBonusItemState ) {
            const oldState = this._state;
            this._state = newState;
            this.onStateChange.emit( { oldState, newState, item: this } );
        }
    }

    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( Zen.GameObjectConfig, PickBonusItem, "pickBonusItem" ) );
}