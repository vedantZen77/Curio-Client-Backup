/// <reference path="./taskContext.ts" />

module Game {

    /**
     * A data storage object for all information needed to run a {@link BaseFinishRoundActionBuilder} or any of its subclasses.
     */
    export class FinishRoundContext extends TaskContext {

        /**
         * The task configuration for the game's finish round task.
         */
        public readonly taskConfig: FinishRoundTaskConfig;

        /**
         * Whether or not the related spin result has any wins.
         */
        public readonly hasWins: boolean;

        /**
         * Creates a new finish round context.
         * @param taskConfig The config of the FinishRoundTask which this pertains to.
         */
        public constructor( taskConfig: FinishRoundTaskConfig ) {
            super( taskConfig );

            this.hasWins = (
                ( this.spinResult.winAmount > 0 ) ||
                ( this.spinResult.winSequences && this.spinResult.winSequences.sequences && ( this.spinResult.winSequences.sequences.length > 0 ) ) ||
                ( this.spinResult.triggerSequences && this.spinResult.triggerSequences.sequences && ( this.spinResult.triggerSequences.sequences.length > 0 ) )
            );
        }

        /**
         * Gets the timing key to use for the spin hold time, depending on game state and the context's spin result.
         * @param gameState The game state to get the hold time key for.
         * @returns The timing key for the hold time to apply after the spin.
         */
        public getSpinHoldTimeKey( gameState: Zen.Slots.GameStates.BASE_GAME | Zen.Slots.GameStates.FREE_SPINS ): ( keyof IGameTimings ) {

            const getValue = Zen.DataManager.getValue;

            if ( this.hasWins ) {
                if ( getValue( Zen.Slots.GameData.WIN_MULTIPLE ) >= getValue( Game.WinPresentation.Data.BIG_WIN_MULTIPLIER ) ) {
                    return "bigWinHoldTime";
                } else {
                    return ( gameState === GameStates.FREE_SPINS ) ? "freeSpinsWinHoldTime" : "winHoldTime";
                }
            } else {
                return ( gameState === GameStates.FREE_SPINS ) ? "freeSpinsNonWinHoldTime" : "nonWinHoldTime";
            }
        }
    }
}