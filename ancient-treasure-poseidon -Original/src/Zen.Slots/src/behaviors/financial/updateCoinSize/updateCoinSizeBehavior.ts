module Zen.Slots {

    /**
     * Increases the coin size on the data model.
     */
    export class UpdateCoinSizeBehavior extends TriggerOnMessageBehavior {

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: UpdateCoinSizeBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            // Get current coin size index
            let coinSizeIndex: number = Zen.DataManager.getValue( Zen.Slots.BetData.COIN_SIZE_INDEX );

            // Get valid coin sizes
            let validCoinSizes: number[] = Zen.DataManager.getValue( Zen.Slots.BetData.VALID_COIN_SIZES );

            // Derive new coin size
            let coinSize: number = validCoinSizes[coinSizeIndex];

            // Set new coin size
            Zen.DataManager.setValue( Zen.Slots.BetData.COIN_SIZE, coinSize );

            // Post update
            let parcel: ICoinSizeData = { coinSize, coinSizeIndex, validCoinSizes };
            Zen.Message.postPriority( "COIN_SIZE_UPDATED", parcel );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new UpdateCoinSizeBehavior( this._config as UpdateCoinSizeBehaviorConfig );
        }
    }
}