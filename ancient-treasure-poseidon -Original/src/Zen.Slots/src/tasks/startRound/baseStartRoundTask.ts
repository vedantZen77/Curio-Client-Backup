module Zen.Slots {

    /**
     * The StartRoundTask is responsible for starting a new round, which usually performs actions at the beginning
     * of a spin, including sending a spin request, and everything else up until the reels are in mid-spin.
     */
    export abstract class BaseStartRoundTask<TConfig extends BaseStartRoundTaskConfig> extends Zen.BaseTask<TConfig> {

        /**
         * The current game state
         */
        protected _gameState: string;

        /**
         * The spin result
         */
        protected _spinResult: Zen.Slots.ISpinResult;

        /**
         * TRUE if autoplay is active
         */
        protected _autoPlayActive: boolean;

        /**
         * The current free games offer ID
         */
        protected _offerId: string;

        /**
         * TRUE if the current bet state will result in a new bet
         * Note that this does NOT take an active free game offer into consideration
         */
        protected _isNewBetState: boolean;

        /**
         * TRUE if currently in base game
         */
        protected _isBaseGameState: boolean;

        /**
         * The actual bet size
         */
        protected _betSize: number;

        /**
         * Creates a new StartRoundTask.
         * @param config The configuration to use for this task.
         */
        public constructor( config: TConfig ) {
            super( config.name, config );
        }

        /**
         * Destroys the object
         */
        public destroy(): void {
            super.destroy();

            this._spinResult = undefined;
        }

        /**
         * Starts this task.
         * @param onComplete (required) Callback that can be invoked when this task has completed.
         */
        public abstract start( onComplete: Zen.BaseTaskCompleteCallback ): void;

        /**
         * Initializes this task.
         */
        protected initialize(): void {

            this.clear();

            this._gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            this._spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT, this._gameState );

            this._autoPlayActive = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE );

            this._offerId = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );

            this._isNewBetState = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_NEW_BET_STATE );
            this._isBaseGameState = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_BASE_GAME_STATE );

            if ( ( this._offerId !== undefined ) || !this._isNewBetState ) {
                this._betSize = 0;
            } else {
                this._betSize = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
            }

            // Store the actual bet size
            Zen.DataManager.setValue( Zen.Slots.GameData.ACTUAL_BET_SIZE, this._betSize );

            // Initialize not-a-refresh state and other start of round values
            Zen.DataManager.setValue( Zen.Slots.GameData.IS_REFRESH, false );
            Zen.DataManager.setValue( Zen.Slots.FreeGamesDataKey.FREEGAMES_IS_REFRESH, false );
            Zen.DataManager.setValue( Zen.Slots.GameData.INVALID_SPIN_CONDITIONS, false );
            Zen.DataManager.setValue( Zen.Slots.GameData.ANTICIPATION_RESULT, undefined );
        }
    }
}