module Game {

    /**
     * Increments the free spins multiplier. Should be run once during each cascade.
     */
    export class IncrementMultiplierActionBuilder extends Zen.BaseActionBuilder {

        /**
         * The build operation perform when the build conditions pass on execute.
         */
        protected buildOnConditionsPass(): void {

            // Don't visually increment the multiplier if we're in base game.
            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            if ( gameState === GameStates.BASE_GAME || gameState === GameStates.BONUS_STARTED_BASE_GAME || gameState === GameStates.FREE_SPINS_STARTED ) {
                return;
            }

            const newMultiplier = ( 1 + Zen.DataManager.getValue<number>( General.Data.CURRENT_MULTIPLIER ) );

            this.put( new Zen.SetDataAction( General.Data.CURRENT_MULTIPLIER, newMultiplier ) );
            this.put( new Zen.MessagePostAction( Multiplier.Operations.DO_PRESENT_MULTIPLIER_INCREMENT, { text: `x${newMultiplier}` } ) );
            this.put( new Zen.MessageListenAction( Multiplier.Notifications.ON_MULTIPLIER_PRESENTATION_COMPLETE ) );
        }
    }
}