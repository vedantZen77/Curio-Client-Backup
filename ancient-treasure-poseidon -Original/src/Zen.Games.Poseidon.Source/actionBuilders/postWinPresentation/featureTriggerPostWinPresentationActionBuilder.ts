/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="../finishRound/baseFinishRoundActionBuilder.ts" />

module Game {

    /**
     * Post-win presentation handler for spins which trigger a feature.
     */
    export class FeatureTriggerPostWinPresentationActionBuilder extends BaseFinishRoundActionBuilder {

        /**
         * Post-win presentation handler for feature trigger states.
         */
        protected buildOnConditionsPass(): void {
            super.buildOnConditionsPass();

            if ( this._roundContext.gameState === GameStates.BONUS_STARTED_FREE_SPINS ) {
                this.put( new ApplyGameTimingAction( this._roundContext.getSpinHoldTimeKey( GameStates.FREE_SPINS ) ) );
            } else {
                this.put( new ApplyGameTimingAction( this._roundContext.getSpinHoldTimeKey( GameStates.BASE_GAME ) ) );
            }
        }
    }

    ActionBuilders.POST_WIN_PRESENTATION[GameStates.FREE_SPINS_STARTED] = FeatureTriggerPostWinPresentationActionBuilder;
    ActionBuilders.POST_WIN_PRESENTATION[GameStates.BONUS_STARTED_BASE_GAME] = FeatureTriggerPostWinPresentationActionBuilder;
    ActionBuilders.POST_WIN_PRESENTATION[GameStates.BONUS_STARTED_FREE_SPINS] = FeatureTriggerPostWinPresentationActionBuilder;
}