module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixPhysicsTransitAnimator's configuration.
     */
    export class SymbolMatrixPhysicsTransitAnimatorConfig extends BaseSymbolMatrixAnimatorConfig {

        /**
         * Configures the starting speed of the animator, as a multiplier of what linear speed would be necessary to move the animator the required distance
         * in the configured time.  Typical values will be between 0 and 1.  If 0 is used, the animator will start from rest.  If 1 is used, the animator
         * will start at the constant speed necessary, which will make acceleration unnecessary.
         */
        public startingSpeedRatio: number;

        /** (Optional) If specified, this will override the x position (in cell coordinates) of where the animator starts. */
        public startX: number;

        /** (Optional) If specified, this will override the y position (in cell coordinates) of where the animator starts. */
        public startY: number;

        /** (Optional) If specified, this will override the z position (in cell coordinates) of where the animator starts. */
        public startZ: number;

        /** (Optional) If specified, this will override the x position (in cell coordinates) of where the animator ends. */
        public endX: number;

        /** (Optional) If specified, this will override the y position (in cell coordinates) of where the animator ends. */
        public endY: number;

        /** (Optional) If specified, this will override the z position (in cell coordinates) of where the animator ends. */
        public endZ: number;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration 
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.startingSpeedRatio ) ) {
                this.startingSpeedRatio = jsonConfiguration.startingSpeedRatio;
            } else {
                throw new Zen.MissingConfigFieldError( this, this.type, "startingSpeedRatio" );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.startX ) ) {
                this.startX = jsonConfiguration.startX;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.startY ) ) {
                this.startY = jsonConfiguration.startY;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.startZ ) ) {
                this.startZ = jsonConfiguration.startZ;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.endX ) ) {
                this.endX = jsonConfiguration.endX;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.endY ) ) {
                this.endY = jsonConfiguration.endY;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.endZ ) ) {
                this.endZ = jsonConfiguration.endZ;
            }
        }
    }

    // Auto-register for factory creation.
    Zen.Factory.register( SymbolMatrixPhysicsTransitAnimatorConfig, "symbolMatrixPhysicsTransitAnimatorConfig" );
}