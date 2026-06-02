module Zen.Slots {

    /**
     * The configuration for a spin animator's deceleration.
     */
    export class SymbolMatrixSpinAnimatorDecelerationConfig {

        /**
         * Messages that will be listened for to start deceleration.
         */
        public startMessages: string[];

        /**
         * Deceleration rate scalar, typically a value between 0.0 to 1.0. This value is multiplied
         * against the spin animator's speed every frame when the reel is decelerating.
         */
        public rate: number = 1.0;

        /**
         * An optional delay before deceleration will begin when triggered via `startMessages`.
         */
        public delay: number = 0.0;

        /**
         * If true, and the animator is decelerating when quick stop is triggered, the animator speed will
         * slam to its configured maxSpeed
         */
        public slamToMaxSpeedOnQuickStop: boolean = false;

        /**
         * If true, and the animator is decelerating when quick spin is enabled, the animator speed will
         * slam to its configured maxSpeed
         */
        public slamToMaxSpeedOnQuickSpin: boolean = false;

        /**
         * Optional.  If configured, the speed cannot be reduced beyond this value during deceleration.
         */
        public minSpeed: number = 0.0;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration
         */
        public populateFromJson( jsonConfiguration: any ): void {

            // Start messages
            if ( Zen.Utilities.exists( jsonConfiguration.startMessages ) ) {
                this.startMessages = jsonConfiguration.startMessages;
            } else {
                throw new Zen.MissingConfigFieldError( this, "SymbolMatrixSpinAnimatorDecelerationConfig", "startMessages" );
            }

            // Deceleration rate 
            if ( Zen.Utilities.exists( jsonConfiguration.rate ) ) {
                this.rate = jsonConfiguration.rate;
            }

            // Delay
            if ( Zen.Utilities.exists( jsonConfiguration.delay ) ) {
                this.delay = jsonConfiguration.delay;
            }

            // Slam To Max Speed On Quick Stop
            if ( Zen.Utilities.exists( jsonConfiguration.slamToMaxSpeedOnQuickStop ) ) {
                this.slamToMaxSpeedOnQuickStop = jsonConfiguration.slamToMaxSpeedOnQuickStop;
            }

            // Slam To Max Speed On Quick Spin
            if ( Zen.Utilities.exists( jsonConfiguration.slamToMaxSpeedOnQuickSpin ) ) {
                this.slamToMaxSpeedOnQuickSpin = jsonConfiguration.slamToMaxSpeedOnQuickSpin;
            }

            // Min Speed
            if ( Zen.Utilities.exists( jsonConfiguration.minSpeed ) ) {
                this.minSpeed = jsonConfiguration.minSpeed;
            }
        }
    }

}