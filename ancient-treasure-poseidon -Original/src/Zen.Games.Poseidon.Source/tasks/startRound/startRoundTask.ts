/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * The StartRoundTask is responsible for starting a new round, which usually performs actions at the beginning
     * of a spin, including sending a spin request, and everything else up until the reels are in mid-spin.
     */
    export class StartRoundTask extends Zen.Slots.BaseStartRoundTask<StartRoundTaskConfig> implements Zen.IDataProvider {

        /**
         * The information context containing data relevant to this round.
         * This is generated anew each time the task starts.
         */
        protected _roundContext: StartRoundContext;

        /**
         * Creates a new StartRoundTask.
         * @param config The configuration to use for this task.
         */
        public constructor( config: StartRoundTaskConfig ) {
            super( config );
            Zen.DataManager.registerProvider( this );
        }

        /**
         * Releases resources held by this object.
         */
        public destroy() {
            Zen.DataManager.unregisterProvider( this );
            super.destroy();
        }

        /**
         * Starts this task.
         * @param onComplete Callback that can be invoked when this task has completed.
         */
        public start( onComplete: Zen.BaseTaskCompleteCallback ): void {

            this.initialize();

            // Reset the animation state of all symbols.
            this.add( new SetSymbolsToAnimationStateAction( GameDataContainer.SYMBOL_MATRIX_NAME, Zen.Slots.SymbolAnimationStates.STATIC ) );

            // Build the start round out. The builder will build appropriately based on if spin conditions were validated.
            this.add( new StartRoundActionBuilder( this._roundContext ) );

            // Complete
            this.add( new Zen.TaskCompleteAction( onComplete, this ) );

            this.execute();
        }

        /**
         * Gets a value using the provided property name and parameter.
         * @param propertyName The name of the property to get.
         * @param param The parameter to be used when getting.
         */
        public getValue<T>( propertyName: any, param?: any ): T {
            let value: any;
            switch ( propertyName ) {
                case General.Data.GAME_STATE_AT_START_OF_ROUND:

                    // If this is queried before any rounds are started, fall back to the current game state (the one refreshed into).
                    value = this._roundContext?.gameState ?? Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );
                    break;
            }

            return value as T;
        }

        /**
         * Initializes this task.
         */
        protected initialize(): void {
            super.initialize();
            this._roundContext = new StartRoundContext( this._config );
        }
    }
}