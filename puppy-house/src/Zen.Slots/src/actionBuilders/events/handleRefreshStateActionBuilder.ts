module Zen.Slots {

    /**
     * Handles making a refresh request and level initialization
     */
    export class HandleRefreshStateActionBuilder extends Zen.BaseActionBuilder {

        /**
         * Behavior to handle the refresh request and level initialization
         */
        protected buildOnConditionsPass(): void {
            const stateLevelInfo = Zen.StateLevelInfoConfig.getStateInfoConfig( GameStates.STARTUP );

            // Get and activate the required asset sets for the active levels defined by the game state
            const requiredAssetSets = Zen.LevelManager.getRequiredAssets( stateLevelInfo.levels, true );
            Zen.AssetManager.activateAssetSets( requiredAssetSets, true );

            // Send and wait for refresh request
            this.put( new Zen.ServerRequestAction( Zen.Slots.Messages.REQUEST_REFRESH ) );
            this.put( new Zen.MessageListenAction( Zen.ServerMessage.RECEIVED_RESPONSE ) );

            // Load any declared activated levels
            this.put( new Zen.VerifyAssetSetsAction( requiredAssetSets, true ) );
            this.put( new Zen.LevelLoadAction( stateLevelInfo.levels ) );
        }
    }
}