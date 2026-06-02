module Game {

    /**
     * The configuration of game data container values.
     */
    export class GameDataConfig extends Zen.Slots.BaseGameDataConfig {

        /**
         * The configured timings for the game.
         */
        public timings: IGameTimings;

        /**
         * Conditional overrides describing the reel set to use when certain conditions pass.
         */
        public reelSetOverrides: Zen.DynamicConfigValue<string>;

        /**
         * The name of the container which symbols should be moved to during the retrigger.
         */
        public retriggerSymbolContainer: string;

        /**
         * Voice over languages that are supported by this game
         */
        public voiceOverLanguages: string[] = ["en"];

        /**
         * Populates this configuration from the provided JSON.
         * @param json The JSON to populate from.
         */
        public populateFromJson( json: any ): void {
            super.populateFromJson( json );

            this.retrieveOptionalFields( json, ["timings", "retriggerSymbolContainer", "voiceOverLanguages"] );
            this.reelSetOverrides = new Zen.DynamicConfigValue<string>( json.reelSetOverrides );
        }
    }
}