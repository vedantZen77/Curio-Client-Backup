module Zen.Console {

    /**
     * Represents the configuration for an instance of the Behavior class.
     */
    export class HandleAutoplayClickBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * Name of the autoplay panel name.
         */
        public autoplayPanelName: string;

        /**
         * Messages to be posted when the autoplay panel should be shown.
         */
        public showPanelMessages: string[];

        /**
         * Messages to be posted when the autoplay panel should be hidden.
         */
        public hidePanelMessages: string[];

        /**
         * Messages to be posted when the custom autoplay dialog should be shown.
         */
        public hasCustomMessages: string[];

        /**
         * Data to be sent with each `hasCustomMessages` code in a very specific situation; when there is an active Free Games session and
         * the hasCustomAlways option is `true`.  In this situation clicking the autoplay start button should behave as the Until Stop option.
         */
        public hasCustomFreeGamesUserData: string;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.autoplayPanelName = jsonConfiguration.autoplayPanelName;
            this.showPanelMessages = jsonConfiguration.showPanelMessages;
            this.hidePanelMessages = jsonConfiguration.hidePanelMessages;
            this.hasCustomMessages = jsonConfiguration.hasCustomMessages;
            this.hasCustomFreeGamesUserData = jsonConfiguration.hasCustomFreeGamesUserData;
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( HandleAutoplayClickBehaviorConfig, HandleAutoplayClickBehavior, "handleAutoplayClick" ) );
}