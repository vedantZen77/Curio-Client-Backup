/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />

module Game {

    /**
     * End of round handler for free spins.
     */
    export class FreeSpinsFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {

        /**
         * End of round handler for free spins.
         */
        protected buildOnConditionsPass(): void {
            super.buildOnConditionsPass();

            // Ensure the spin button is still hidden.
            this.put( new Zen.Console.SpinButtonChangeStateAction( Zen.Console.SpinButtonStates.STATE_HIDDEN ) );

            // Perform next free spins action.
            this.put( new Zen.Slots.FreeSpinAutoPlayAction( undefined, undefined ) );
        }
    }

    ActionBuilders.FINISH_ROUND[GameStates.FREE_SPINS] = FreeSpinsFinishRoundActionBuilder;
}