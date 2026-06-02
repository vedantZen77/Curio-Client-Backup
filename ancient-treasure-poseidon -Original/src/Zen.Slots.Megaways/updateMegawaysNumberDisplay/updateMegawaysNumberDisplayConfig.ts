module Zen.Slots.Megaways {

    /**
     * Represents the configuration for an instance of the UpdateMegawaysNumberDisplayBehavior class.
     */
    export class UpdateMegawaysNumberDisplayBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * List of message codes which will trigger this behavior.
         * DEFAULT: Zen.Slots.SymbolMessages.ON_SYMBOL_GROUP_BOUNCE_STARTED, ClientServiceMessage.GAME_READY
         */
        public messages: string[] = [SymbolMessages.ON_SYMBOL_GROUP_BOUNCE_STARTED, ClientServiceMessage.GAME_READY];

        /**
         * List of message codes which will reset the display.
         * DEFAULT: Zen.Slots.ReelMessage.SPIN_START
         */
        public resetMessages: string[] = [ReelMessage.SPIN_START];

        /**
         * Whether to reset the display to 0 or to empty on reset message.
         * DEFAULT: false
         */
        public resetToZero: boolean = false;

        /**
         * If quick spin is on, ignore messages which specify a reel other than the last one.
         * Will cause the display to update only to the final result in this mode.
         * DEFAULT: false
         */
        public collapseInQuickSpin: boolean = false;

        /**
         * If quick stop is on, ignore messages which specify a reel other than the last one.
         * Will cause the display to update only to the final result in this mode.
         * DEFAULT: true
         */
        public collapseInQuickStop: boolean = true;

        /**
         * (Optional) Override for specifying the index for the final landed reel. Will normally use the highest numbered reel.
         * Only used while collapseInQuickStop and/or collapseInQuickSpin are true.
         */
        public finalReelIndex: number;

        /**
         * The duration of the fade out of the display when it resets.
         * Set this <= 0 to disable the fade.
         * DEFAULT: 0.25
         */
        public resetFadeDuration: number = 0.25;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );
            this.retrieveOptionalFields( jsonConfiguration, ["resetMessages", "resetToZero", "collapseInQuickSpin", "collapseInQuickStop",
                "finalReelIndex", "resetFadeDuration"] );
        }
    }

    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( UpdateMegawaysNumberDisplayBehaviorConfig, UpdateMegawaysNumberDisplayBehavior, "updateMegawaysNumberDisplay" ) );
}