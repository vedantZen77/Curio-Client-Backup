module Zen.Slots {

    /**
     * The configuration of game data container values, specific for win presentation.
     */
    export abstract class BaseWinPresentationConfig {

        /**
         * (Optional) Message to track when the win presentation becomes active.
         */
        public onWinPresentationStartMessage: string = ReelMessage.WIN_PRESENTATION_START;

        /**
         * (Optional) Message to track when the win presentation becomes inactive.
         */
        public onWinPresentationEndMessage: string = ReelMessage.WIN_PRESENTATION_END;

        /**
         * Time (in seconds) to hold between the time the count up ends and the time to continue
         */
        public countUpHoldDelay: number = 0.5;

        /**
         * Message parcels to send once the count up is complete and it's OK to continue.
         */
        public countUpCompleteMessages: Zen.MessagePackage[];

        /**
         * Populates this configuration from the provided JSON.
         * @param json The JSON to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( Utilities.exists( jsonConfiguration ) ) {
                if ( Utilities.exists( jsonConfiguration.winPresentationStartMessage ) ) {
                    this.onWinPresentationStartMessage = jsonConfiguration.winPresentationStartMessage;
                }

                if ( Utilities.exists( jsonConfiguration.winPresentationEndMessage ) ) {
                    this.onWinPresentationEndMessage = jsonConfiguration.winPresentationEndMessage;
                }

                if ( Utilities.exists( jsonConfiguration.countUpHoldDelay ) ) {
                    this.countUpHoldDelay = Number( jsonConfiguration.countUpHoldDelay );
                }

                this.countUpCompleteMessages =
                    Zen.MessagePackage.fromJsonArray( jsonConfiguration.countUpCompleteMessages, Zen.MessagePostType.POST_PRIORITY );
            }
        }
    }
}