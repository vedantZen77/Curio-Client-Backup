module Zen.Slots {

    /**
     * Represents the configuration for an instance of the WaysWinPresentationBehavior class.
     */
    export class WaysWinPresentationBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * TRUE shows symbol graphic in message for winning symbol
         */
        public showWinningSymbol: DynamicConfigValue<boolean>;

        /**
         * Message for displaying the text and symbol sprite
         */
        public displayMessage: string;

        /**
         * Message for clearing text and symbol sprite
         */
        public clearMessages: string[];

        /**
         * Maps each symbol name to a sprite component name
         * used to display symbol sprites in the message
         */
        public spriteMap: Dictionary<string>;

        /**
         * String name of text componenet to use for displaying message
         */
        public textComponentName: string;

        /**
         * Total duration for presentation in seconds.
         * Each cascade win is then total / num wins of seconds
         */
        public presentationDuration: number = 1.0;

        /**
         * Token to look for in the messages for replacing
         * with the formatted win amount
         */
        public valueToken: string = "${Wins_Value}";

        /**
         * Token to look for in the messages for replacing
         * with the number of ways won
         */
        public numberOfWaysToken: string = "${Ways_Number}";

        /**
         * Token to look for in the message for replacing
         * with either num symbols won or the symbol sprite
         */
        public symbolToken: string = "${Symbol}";

        /**
         * Localization key for the message to use when display a multi-way win.
         */
        public localizationKey: DynamicConfigValue<string>;

        /**
         * Localization key for the message to use when display a 1-way win.
         */
        public localizationKeySingular: DynamicConfigValue<string>;

        /**
         * Parses config settings into properties
         * @param jsonConfiguration JSON from config settings
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Find optional fields that already have defaults
            // or are not required for functioning
            this.retrieveOptionalFields(
                jsonConfiguration,
                [
                    "spriteMap",
                    "presentationDuration",
                    "valueToken",
                    "numberOfWaysToken",
                    "symbolToken"
                ]
            );

            this.showWinningSymbol = new DynamicConfigValue<boolean>( jsonConfiguration.showWinningSymbol ?? false );
            this.localizationKey = new DynamicConfigValue<string>( jsonConfiguration.localizationKey );
            this.localizationKeySingular = new DynamicConfigValue<string>( jsonConfiguration.localizationKeySingular );

            // Find required fields for functioning properly
            this.retrieveRequiredFields(
                jsonConfiguration,
                [
                    "displayMessage",
                    "clearMessages",
                    "textComponentName"
                ]
            );
        }
    }

    // Register this behavior factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        WaysWinPresentationBehaviorConfig,
        WaysWinPresentationBehavior,
        "waysWinPresentation"
    ) );
}