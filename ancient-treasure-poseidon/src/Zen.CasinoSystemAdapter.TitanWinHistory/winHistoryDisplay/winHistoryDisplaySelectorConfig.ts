namespace Zen.CasinoSystemAdapter.WinHistory {

    /**
     * Represents the configuration for an instance of the WinHistoryDisplaySelectorBehavior class.
     */
    export class WinHistoryDisplaySelectorBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        private _requiredFields: string[] = ["numberOfConcurrentDisplays", "displayNames"];
        private _optionalFields: string[] = ["numberOfSwappedDisplays", "initialDisplayNames", "swapTimerDuration", "doPauseTimerMessages",
            "doResumeTimerMessages", "onTransitionInMessages", "onTransitionOutMessages", "doTransitionMessages"];

        /**
         * How many displays we will show at once.
         */
        public numberOfConcurrentDisplays: number;

        /**
         * (Optional) How many of the visible displays will be swapped out when triggered.
         * NOTE: Must be <= numberOfConcurrentDisplays.
         * DEFAULT: 1
         */
        public numberOfSwappedDisplays: number = 1;

        /**
         * The names of the win history displays to control.
         */
        public displayNames: string[];

        /**
         * (Optional) The names of the displays to show initially.
         * If undefined, initial displays are randomly selected.
         */
        public initialDisplayNames: string[];

        /**
         * (Optional) The duration in seconds before the selector swaps to the next displays.
         * If undefined, displays will only swap on message.
         */
        public swapTimerDuration: number;

        /**
         * (Optional) Messages which pause the swap timer.
         */
        public doPauseTimerMessages: string[];

        /**
         * (Optional) Messages which resume the swap timer.
         */
        public doResumeTimerMessages: string[];

        /**
         * (Optional) Messages sent on display swap transition in.
         * Sent in the format <onSwapMessageCode>:<transitionedDisplayName>
         */
        public onTransitionInMessages: IMessagePackage[];

        /**
         * (Optional) Messages sent on display swap transition out.
         * Sent in the format <onSwapMessageCode>:<transitionedDisplayName>
         */
        public onTransitionOutMessages: IMessagePackage[];

        /**
         * (Optional) Messages which prompt a transition.
         * Allow for an array of indices of which displays to transition in to be sent as the parcel.
         */
        public doTransitionMessages: string[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );

            this.onTransitionInMessages = MessagePackage.fromJsonArray( this.onTransitionInMessages );
            this.onTransitionOutMessages = MessagePackage.fromJsonArray( this.onTransitionOutMessages );
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory(
        new BehaviorFactory( WinHistoryDisplaySelectorBehaviorConfig, WinHistoryDisplaySelectorBehavior, "winHistoryDisplaySelector" ) );
}