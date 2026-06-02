/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />

module Game {

    /**
     * End of round handler for the bonus game.
     */
    export class PickBonusStartedFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {

        /**
         * End of round handler for the bonus game.
         */
        protected buildOnConditionsPass(): void {
            super.buildOnConditionsPass();

            // Cancel autoplay, if active
            this.put( new Zen.MessagePostAction( Zen.Slots.AutoPlayMessage.STOP, undefined, true ) );

            // Perform the transition into the bonus.
            this.put( new TransitionToPickBonusAction() );

            // Allow picks to be selected
            this.put( new Zen.MessagePostAction( Zen.PickBonus.PickBonusMessage.BONUS_ACTIVATE, undefined, true ) );

            // Wait for the bonus to be completed
            this.put( new Zen.MessageListenAction( Zen.PickBonus.PickBonusMessage.ON_BONUS_COMPLETE ) );

            // Trigger the finish bonus task
            // NOTE: Intentionally positing non-priority here to allow this action builder to complete
            this.put( new Zen.MessagePostAction( Transition.Operations.DO_FINISH_PICK_BONUS_ROUND ) );
        }
    }

    ActionBuilders.FINISH_ROUND[GameStates.BONUS_STARTED_BASE_GAME] = PickBonusStartedFinishRoundActionBuilder;
    ActionBuilders.FINISH_ROUND[GameStates.BONUS_STARTED_FREE_SPINS] = PickBonusStartedFinishRoundActionBuilder;
}
