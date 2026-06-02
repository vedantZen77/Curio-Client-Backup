module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixPhysicsInsertAnimator's configuration.
     */
    export class SymbolMatrixPhysicsInsertAnimatorConfig extends BaseSymbolMatrixAnimatorConfig {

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

        /**
         * (Optional) If specified, this will override the x position (in cell coordinates) of where the animator is trying to reach in the specified time.
         * The animator may end closer or farther than this coordinate, but this is the coordinate it is trying to reach in the specified time.  In this way,
         * all animators will move within the vis area with consistent speed/acceleration, regardless of how far they need to travel.
         */
        public virtualEndX: number;

        /** (Optional) (See 'x' description above.  This is the 'y' coordinate) */
        public virtualEndY: number;

        /** (Optional) (See 'x' description above.  This is the 'z' coordinate) */
        public virtualEndZ: number;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration 
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, ["startingSpeedRatio"] );
            this.retrieveOptionalFields( jsonConfiguration, ["startX", "startY", "startZ", "virtualEndX", "virtualEndY", "virtualEndZ"] );
        }
    }

    // Auto-register for factory creation.
    Zen.Factory.register( SymbolMatrixPhysicsInsertAnimatorConfig, "symbolMatrixPhysicsInsertAnimatorConfig" );
}