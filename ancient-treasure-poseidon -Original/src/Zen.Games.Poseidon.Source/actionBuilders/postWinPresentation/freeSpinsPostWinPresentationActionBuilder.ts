/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="../finishRound/baseFinishRoundActionBuilder.ts" />

module Game {

    /**
     * Post-win presentation handler for free spins.
     */
    export class FreeSpinsPostWinPresentationActionBuilder extends BaseFinishRoundActionBuilder {

        /**
         * Post-win presentation handler for free spins.
         */
        protected buildOnConditionsPass(): void {
            super.buildOnConditionsPass();

            this.put( new ApplyGameTimingAction( this._roundContext.getSpinHoldTimeKey( GameStates.FREE_SPINS ) ) );
        }
    }

    ActionBuilders.POST_WIN_PRESENTATION[GameStates.FREE_SPINS] = FreeSpinsPostWinPresentationActionBuilder;
}