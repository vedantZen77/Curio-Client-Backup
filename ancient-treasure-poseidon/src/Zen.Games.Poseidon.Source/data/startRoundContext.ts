module Game {

    /**
     * Contains the information commonly needed to start a new round.
     */
    export class StartRoundContext extends TaskContext {

        /**
         * The game state this round is occurring in.
         */
        public readonly gameState: string;

        /**
         * The relevant spin result.
         */
        public readonly spinResult: Zen.Slots.ISpinResult;

        /**
         * Whether or not autoplay was active at instantiation.
         */
        public readonly autoPlayActive: boolean;

        /**
         * The free games offer ID that was present at instantiation.
         */
        public readonly offerId: string;

        /**
         * True if the game state indicates we are making a new bet.
         * Note that this does NOT take an active free game offer into consideration.
         */
        public readonly isNewBetState: boolean;

        /**
         * True if the current game state is considered to be in base game.
         */
        public readonly isBaseGameState: boolean;

        /**
         * The actual bet size.
         */
        public readonly betSize: number;

        /**
         * Stands up a new start round data context.
         * @param taskConfig The config of the StartRoundTask which this pertains to.
         */
        public constructor(taskConfig: StartRoundTaskConfig) {
            super(taskConfig);
            this.autoPlayActive = Zen.DataManager.getValue(Zen.Slots.AutoPlayData.IS_ACTIVE);
            this.offerId = Zen.DataManager.getValue(Zen.Slots.BetData.OFFER_ID);
            this.isNewBetState = Zen.DataManager.getValue(Zen.Slots.GameData.IS_NEW_BET_STATE);
            this.isBaseGameState = Zen.DataManager.getValue(Zen.Slots.GameData.IS_BASE_GAME_STATE);
            this.betSize = Zen.DataManager.getValue(Zen.Slots.GameData.ACTUAL_BET_SIZE);

            // Add debug logging
            // console.log("[DEBUG] StartRoundContext - ACTUAL_BET_SIZE:", this.betSize);
            // console.log("[DEBUG] StartRoundContext - CURRENT_BET:", Zen.DataManager.getValue(Zen.Slots.BetData.CURRENT_BET));
            // console.log("[DEBUG] StartRoundContext - BET_SIZE:", Zen.DataManager.getValue(Zen.Slots.BetData.BET_SIZE));
        }
    }
}