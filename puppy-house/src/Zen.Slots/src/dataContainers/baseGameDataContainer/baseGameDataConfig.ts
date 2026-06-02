module Zen.Slots {

    /**
     * The configuration of game data container values.
     */
    export abstract class BaseGameDataConfig extends Zen.BaseConfig {

        /** Indicates the game states for which the console controls should be enabled. */
        public consoleEnabledGameStates: string[] = [];

        /** Indicates which game states define a "base game" round. */
        public baseGameRoundGameStates: string[] = [];

        /** Indicates game states in which a new bet is to be made. */
        public newBetGameStates: string[] = [];

        /** The game states in which bet bounds checks should occur. */
        public betBoundsCheckGameStates: string[] = [];

        /** Indicates which game states represent free spins (normal, super, or max). */
        public freeSpinsGameStates: string[] = [];

        /** Indicates which game states represent free spins option selection. */
        public freeSpinsOptionGameStates: string[] = [];

        /** This maps the feature buy index to the server action verb */
        public purchaseFeatureActionsByIndex: string[] = [
            "FreeSpinsStandardBuy", // index 0
            "FreeSpinsEnhancedBuy", // index 1
            "JackpotPickBuy" // index 2
        ];

        /**
         * Populates this configuration from the provided JSON.
         * @param json The JSON to populate from.
         */
        public populateFromJson(json: any): void {
            if (Utilities.exists(json.consoleEnabledGameStates)) {
                this.consoleEnabledGameStates = json.consoleEnabledGameStates as string[];
            } else {
                throw new Error("GameDataConfig requires property 'consoleEnabledGameStates' to be defined as a string array.");
            }

            if (Utilities.exists(json.baseGameRoundGameStates)) {
                this.baseGameRoundGameStates = json.baseGameRoundGameStates as string[];
            } else {
                throw new Error("GameDataConfig requires property 'baseGameRoundGameStates' to be defined as a string array.");
            }

            if (Utilities.exists(json.newBetGameStates)) {
                this.newBetGameStates = json.newBetGameStates as string[];
            } else {
                throw new Error("GameDataConfig requires property 'newBetGameStates' to be defined as a string array.");
            }

            if (Utilities.exists(json.betBoundsCheckGameStates)) {
                this.betBoundsCheckGameStates = json.betBoundsCheckGameStates as string[];
            } else {
                // Previously this was a defaulted value (see below for reference), now it is a hard error.
                // this.betBoundsCheckGameStates = [GameStates.BASE_GAME, GameStates.FREE_SPINS_COMPLETE, GameStates.RESPIN_COMPLETE];
                throw new Error("GameDataConfig requires property 'betBoundsCheckGameStates' to be defined as a string array.");
            }

            if (Utilities.exists(json.freeSpinsGameStates)) {
                this.freeSpinsGameStates = json.freeSpinsGameStates as string[];
            } else {
                throw new Error("GameDataConfig requires property 'freeSpinsGameStates' to be defined as a string array.");
            }

            if (Utilities.exists(json.freeSpinsOptionGameStates)) {
                this.freeSpinsOptionGameStates = json.freeSpinsOptionGameStates as string[];
            } else {
                throw new Error("GameDataConfig requires property 'freeSpinsOptionGameStates' to be defined as a string array.");
            }
        }
    }
}