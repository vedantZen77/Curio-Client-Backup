module Zen.Slots {

    /**
     * Increases the coin size on the data model.
     */
    export class DecreaseCoinSizeBehavior extends TriggerOnMessageBehavior {

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DecreaseCoinSizeBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            let currentValue = Zen.DataManager.getValue<number>( Zen.Slots.BetData.COIN_SIZE_INDEX );
            Zen.DataManager.setValue<number>( Zen.Slots.BetData.COIN_SIZE_INDEX, currentValue - 1 );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new DecreaseCoinSizeBehavior( this._config as DecreaseCoinSizeBehaviorConfig );
        }
    }
}