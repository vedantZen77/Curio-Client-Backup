module Zen.Console {

    /**
     * Configuration for pausing continuous spin during forced turbo when big wins occur.
     */
    export class PauseContinuousSpinOnBigWinBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Duration in seconds to pause continuous spinning after a big win notification.
         * Default: 2.5 seconds
         */
        public delaySeconds: number = 2.5;

        /**
         * Minimum seconds the big win celebration stays visible during forced turbo so the player can release the key.
         * Effective pause delay is max(delaySeconds, gracePeriodSeconds).
         * Default: 2 seconds
         */
        public gracePeriodSeconds: number = 2;

        /**
         * Array of message codes to listen for that indicate a big win threshold was hit.
         * Default: All big win threshold notifications (15x, 30x, 60x, 90x)
         */
        public listenMessages: string[] = [
            "Config.Countup.Notifications.ON_HIT_15x",
            "Config.Countup.Notifications.ON_HIT_30x",
            "Config.Countup.Notifications.ON_HIT_60x",
            "Config.Countup.Notifications.ON_HIT_90x"
        ];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.definition ) ) {
                const definition = jsonConfiguration.definition;

                if ( Zen.Utilities.exists( definition.delaySeconds ) ) {
                    this.delaySeconds = Number( definition.delaySeconds );
                }

                if ( Zen.Utilities.exists( definition.gracePeriodSeconds ) ) {
                    this.gracePeriodSeconds = Number( definition.gracePeriodSeconds );
                }

                if ( Zen.Utilities.exists( definition.listenMessages ) ) {
                    this.listenMessages = definition.listenMessages;
                }
            }
        }
    }
}

