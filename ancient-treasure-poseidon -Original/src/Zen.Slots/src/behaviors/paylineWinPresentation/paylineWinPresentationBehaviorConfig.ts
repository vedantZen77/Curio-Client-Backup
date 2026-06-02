module Zen.Slots {

    /**
     * Represents the configuration for an instance of the OnMessageCounterBehavior class.
     */
    export class PaylineWinPresentationBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Messages that start payline win presentation
         */
        public startMessages: string[];

        /**
         * Messages that clear payline win presentation
         */
        public clearMessages: string[];

        /**
         * Message that displays a single payline win presentation
         * @param {Zen.Slots.IWinSequence} parcel The win sequence to display. If undefined, clears it.
         */
        public displayMessage: string;

        /**
         * Duration of one full cycle of all win sequences
         */
        public cycleDuration: number = 1.0;

        /**
         * TRUE if it should loop infinitely until interrupted
         */
        public isLooping: boolean = false;

        /**
         * TRUE if the payline win should ALWAYS be shown, regardless of publisher
         */
        public alwaysShow: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.startMessages = jsonConfiguration.startMessages;
            this.clearMessages = jsonConfiguration.clearMessages;

            this.displayMessage = jsonConfiguration.displayMessage;

            if ( Zen.Utilities.exists( jsonConfiguration.cycleDuration ) ) {
                this.cycleDuration = Number( jsonConfiguration.cycleDuration );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.isLooping ) ) {
                this.isLooping = Boolean( jsonConfiguration.isLooping );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.alwaysShow ) ) {
                this.alwaysShow = Boolean( jsonConfiguration.alwaysShow );
            }
        }
    }

    // Register this behavior factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        PaylineWinPresentationBehaviorConfig,
        PaylineWinPresentationBehavior,
        "paylineWinPresentation"
    ) );
}