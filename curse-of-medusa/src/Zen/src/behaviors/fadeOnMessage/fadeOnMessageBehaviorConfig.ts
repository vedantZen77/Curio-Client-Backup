module Zen {

    /**
     * Represents the configuration for an instance of the FadeOnMessageBehavior class.
     */
    export class FadeOnMessageBehaviorConfig extends BaseBehaviorConfig {

        /**
         * The fade out message. Parcel is the duration.
         */
        public fadeOutMessage: string;

        /**
         * The fade in message. Parcel is the duration.
         */
        public fadeInMessage: string;

        /**
         * The fade duration
         */
        public duration: number = 0.001;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.fadeOutMessage ) ) {
                this.fadeOutMessage = String( jsonConfiguration.fadeOutMessage );
            }

            if ( Utilities.exists( jsonConfiguration.fadeInMessage ) ) {
                this.fadeInMessage = String( jsonConfiguration.fadeInMessage );
            }

            if ( !this.fadeOutMessage && !this.fadeInMessage ) {
                throw new Error( "FadeOutMessageBehavior: either a fadeInMessage or a fadeOutMessage code is required!" );
            }

            if ( Utilities.exists( jsonConfiguration.duration ) ) {
                this.duration = Number( jsonConfiguration.duration );
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( FadeOnMessageBehaviorConfig, FadeOnMessageBehavior, "fadeOnMessage" ) );
}