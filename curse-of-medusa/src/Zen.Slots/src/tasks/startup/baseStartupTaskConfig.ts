module Zen.Slots {

    /**
     * The configuration for a startup task.
     */
    export class BaseStartupTaskConfig extends Zen.BaseTaskConfig {

        // private static _requiredFields = [];
        private static _optionalFields = ["initialAssetSets", "showFreeGamesStates"];

        /**
         * A list of the asset sets that are required to be loaded first.
         */
        public initialAssetSets: string[];

        /**
         * A collection of actions to be executed after the typical startup tasks complete.
         */
        public postStartupActions: Zen.BaseAction[] = [];

        /** 
         * A list of features where we could show free games immediately on load. 
         */
        public showFreeGamesStates: string[] = [GameStates.BASE_GAME, GameStates.FREE_SPINS_COMPLETE, GameStates.RESPIN_COMPLETE];

        /**
         * Populates this configuration from the provided JSON.
         * @param json The JSON to populate from.
         */
        public populateFromJson( json: any ): void {
            super.populateFromJson( json );
            // this.retrieveRequiredFields( json, BaseStartupTaskConfig._requiredFields );
            this.retrieveOptionalFields( json, BaseStartupTaskConfig._optionalFields );
        }
    }

    // Register a factory for this type.
    Zen.TaskManager.registerFactory( new Zen.TaskFactory( BaseStartupTaskConfig, BaseStartupTask, "baseStartup" ) );
}