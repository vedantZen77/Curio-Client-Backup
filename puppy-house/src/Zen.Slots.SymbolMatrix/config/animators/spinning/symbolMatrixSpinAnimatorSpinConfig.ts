module Zen.Slots {

    /**
     * The configuration for a SpinningSymbolMatrixAnimator's spin parameters.
     */
    export class SymbolMatrixSpinAnimatorSpinConfig {

        /**
         * The rate of change integrated into velocity.
         */
        public acceleration: number = 0;

        /**
         * The initial speed when a spin begins.
         */
        public initialSpeed: number = 0;

        /**
         * The maximum speed during a spin.
         */
        public maxSpeed: number = 0;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration
         */
        public populateFromJson( jsonConfiguration: any ): void {

            // Acceleration
            if ( Zen.Utilities.exists( jsonConfiguration.acceleration ) ) {
                this.acceleration = jsonConfiguration.acceleration;
            }

            // InitialSpeed
            if ( Zen.Utilities.exists( jsonConfiguration.initialSpeed ) ) {
                this.initialSpeed = jsonConfiguration.initialSpeed;
            }

            // MaxSpeed
            if ( Zen.Utilities.exists( jsonConfiguration.maxSpeed ) ) {
                this.maxSpeed = jsonConfiguration.maxSpeed;
            }
        }
    }
}