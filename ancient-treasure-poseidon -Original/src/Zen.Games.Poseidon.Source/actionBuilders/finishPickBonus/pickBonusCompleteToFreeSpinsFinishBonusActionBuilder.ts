/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishPickBonusActionBuilder.ts" />

module Game {

    /**
     * Handler for completion of the pick bonus when returning to free spins.
     */
    export class PickBonusCompleteToFreeSpinsFinishBonusActionBuilder extends BaseFinishPickBonusActionBuilder {

        /**
         * Handler for completion of the pick bonus when returning to free spins.
         */
        protected buildOnConditionsPass(): void {
            const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );

            // Reset pot collection count and animation state to first tier
            this.put( new Zen.MessagePostAction( JackpotToken.Operations.DO_RESET_TOKEN_COUNT, undefined, true ) );

            // Restore the matrices to the proper state when returning free spins.
            this.put( new RestoreSymbolMatricesAction() );
            this.put( new Zen.SetDataAction( General.Data.CURRENT_MULTIPLIER, spinResult.activeMultiplier ) );

            // Ensure everything is in the free spins visual state.
            this.put( new TransitionToFreeSpinsAction( undefined, 0, true, spinResult.totalWinAmount, true ) );

            // Perform the transition out of the pick bonus.
            this.put( new TransitionFromPickBonusAction() );
            this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_COMPLETE, GameFeature.PICK_BONUS ) );

            // Display and wait for the Mega Win notification, if necessary
            this.put( new MegaWinNotificationAction() );
        }
    }

    ActionBuilders.FINISH_BONUS[GameStates.BONUS_COMPLETE_FREE_SPINS] = PickBonusCompleteToFreeSpinsFinishBonusActionBuilder;
}