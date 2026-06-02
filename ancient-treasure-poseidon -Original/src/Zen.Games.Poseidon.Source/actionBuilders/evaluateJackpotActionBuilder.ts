module Game {

    /**
     * Builds actions having to do with the jackpot.
     */
    export class EvaluateJackpotActionBuilder extends Zen.BaseActionBuilder {

        /**
         * Creates an instance of EvaluateJackpotActionBuilder.
         * @param actionQueue The action queue to build against. Optional.
         */
        public constructor( actionQueue?: Zen.IActionQueue ) {
            super( actionQueue );
        }

        /**
         * Handles building the appropriate actions for the jackpot eval.
         */
        public buildOnConditionsPass(): void {

            // Transition to the feature if we've started it
            const gameState: string = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );
            switch ( gameState ) {
                case GameStates.BONUS_STARTED_BASE_GAME:
                case GameStates.BONUS_STARTED_FREE_SPINS:

                    // Disable the spin button when transitioning in base game.
                    if ( gameState === GameStates.BONUS_STARTED_BASE_GAME ) {
                        this.put( new Zen.Console.SpinButtonNowSpinningAction( Zen.Console.SpinButtonStates.STATE_DISABLED, undefined, true ) );
                    }

                    // Hold before jackpot resolves
                    this.put( new ApplyGameTimingAction( "delayBeforeJackpot" ) );

                    // Let the jackpot know there will be an award, then start the bonus when it's ready.  
                    this.put( new Zen.MessagePostAction( Zen.Slots.Jackpot.JackpotMessages.START_JACKPOT,
                        { jackpotIndex: undefined, winAmount: undefined } ) );
                    break;
                default:

                    // Otherwise let the jackpot know there is no award.
                    this.put( new Zen.MessagePostAction( Zen.Slots.Jackpot.JackpotMessages.START_JACKPOT, undefined ) );
                    break;
            }
        }
    }
}