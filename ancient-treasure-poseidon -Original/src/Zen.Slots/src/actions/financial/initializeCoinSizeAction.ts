module Zen.Slots {

    /**
     * Initializes the coin size by querying the valid coin sizes and deriving
     * the current coin size index.
     */
    export class InitializeCoinSizeAction extends BaseAction {

        /**
         * Constructs an instance of a InitializeCoinSizeAction.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            // Get current coin size
            let coinSize: number = Zen.DataManager.getValue<number>( Zen.Slots.BetData.COIN_SIZE );

            // Get current coin size index
            let coinSizeIndex: number = Zen.DataManager.getValue<number>( Zen.Slots.BetData.COIN_SIZE_INDEX );

            // Get valid coin sizes
            let validCoinSizes: number[] = Zen.DataManager.getValue<number[]>( Zen.Slots.BetData.VALID_COIN_SIZES );

            // Post
            let parcel: ICoinSizeData = { coinSize, coinSizeIndex, validCoinSizes };
            Zen.Message.postPriority( "COIN_SIZE_INDEX_UPDATED", parcel );
            Zen.Message.postPriority( "COIN_SIZE_UPDATED", parcel );

            this.complete();
        }
    }
}