module Zen.Slots {

    /**
     * Represents the configuration for an instance of the AnticipationSymbolsBehavior class.
     */
    export class AnticipationSymbolsBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        private readonly _requiredFields: string[] = ["reelStopMessage", "stopMessages", "allReelsStoppedMessage"];
        private readonly _optionalFields: string[] = ["anticipateAnyReelStartMessage", "anticipateAnyReelStopMessage", "symbolMatrixName", "postShiftAnimationSwap"];

        /**
         * The message to be listened to for every reel stop.
         */
        public reelStopMessage: string;

        /**
         * The message to listen for when all reels have stopped
         */
        public allReelsStoppedMessage: string;

        /**
         * A set of messages to be listened to when anticipation stops.
         */
        public stopMessages: string[];

        /**
         * Optional. The message to be listened to for every reel which starts anticipating.
         */
        public anticipateAnyReelStartMessage: string;

        /**
         * Optional. The message to be listened to for every reel which stops anticipating.
         */
        public anticipateAnyReelStopMessage: string;

        /**
         * Optional. The name of the symbol matrix to anticipate.
         * Defaults to "symbolMatrix".
         */
        public symbolMatrixName: string = "symbolMatrix";

        /**
         * A dictionary where the key represents a symbol name to be swapped, and the value is the state to swap to.
         * Undefined values will not be applied
         */
        public postShiftAnimationSwap?: Zen.Dictionary<string>;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );
        }
    }

    // Register this behavior factory.
    BehaviorManager.registerFactory( new BehaviorFactory( AnticipationSymbolsBehaviorConfig, AnticipationSymbolsBehavior,
        "anticipationSymbols" ) );
}