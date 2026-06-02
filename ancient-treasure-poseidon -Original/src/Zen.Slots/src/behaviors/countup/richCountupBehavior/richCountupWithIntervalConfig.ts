module Zen.Slots {
    /**
     * Configuration for RichCountupWithInterval
     */
    export class RichCountupWithIntervalConfig extends Zen.Slots.RichCountupBehaviorConfig {

        /**
         * The fields in config which this behavior requires.
         */
        private _requiredFields: string[] = [
            "continueCountupMessage"
        ];

        /**
         * Optional fields.
         */
        private _optionalFields: string[] = [
            "reconcileIdToContinue",
            "interruptIntervalMessage"
        ];

        /**
         * message to trigger whatever is needed
         * during the pause of the count-up.
         */
        public reachedIntervalMessage: Zen.IMessagePackage[];

        /**
         * Messages to stop the tally sound during the
         * interval pause.
         */
        public stopTallySoundMessages: Zen.IMessagePackage[];

        /**
         * Messages to start the tally sound after the
         * interval pause.
         */
        public startTallySoundMessages: Zen.IMessagePackage[];

        /**
         * message listen for to restart the count-up
         */
        public continueCountupMessage: string;

        /**
         * Messages which can interrupt the current interval without completing
         * the entire countup.  If these interrupts are received when there are
         * no more pending intervals then the entire countup is completed.
         */
        public interruptIntervalMessage: string[];

        /**
         * whether or not to check the id in the
         * continue message parcel.
         * if true, will only continue if the passed id
         *          matches the current interval id
         * if false, will always continue on receipt of the
         *           continue message no matter the passed id
         *
         * defaults to false.
         */
        public reconcileIdToContinue: boolean = false;

        /**
         * Populate the configuration from json.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );

            if ( Zen.Utilities.exists( jsonConfiguration.reachedIntervalMessage ) ) {
                this.reachedIntervalMessage = Zen.MessagePackage.fromJsonArray( jsonConfiguration.reachedIntervalMessage, this.defaultPostType );
            } else {
                throw new Error( "RichCountupWithIntervalBehavior: " + this.name + " is missing the reachedIntervalMessage configuration" );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.stopTallySoundMessages ) ) {
                this.stopTallySoundMessages = Zen.MessagePackage.fromJsonArray( jsonConfiguration.stopTallySoundMessages, this.defaultPostType );
            }
            if ( Zen.Utilities.exists( jsonConfiguration.startTallySoundMessages ) ) {
                this.startTallySoundMessages = Zen.MessagePackage.fromJsonArray( jsonConfiguration.startTallySoundMessages, this.defaultPostType );
            }

            const stopTallyMessagesExists: boolean = Zen.Utilities.exists( this.stopTallySoundMessages );
            const startTallyMessagesExists: boolean = Zen.Utilities.exists( this.startTallySoundMessages );

            // Start/stop tally messages either should both exist
            // or both should not exist. If one is defined
            // and not the other, assert.
            assert( startTallyMessagesExists === stopTallyMessagesExists,
                "RichCountupWithIntervalBehavior: " + this.name + " defines one start/stop tally message but not the other" );
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( RichCountupWithIntervalConfig, RichCountupWithIntervalBehavior, "richCountupWithInterval" ) );
}