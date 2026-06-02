module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixNudgeAnimator's configuration.
     */
    export class SymbolMatrixNudgeAnimatorConfig extends BaseSymbolMatrixAnimatorConfig {

        /**
         * The length of time for the animator to nudge in seconds.
         */
        public nudgeTime: number;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Nudge Time
            if ( Zen.Utilities.exists( jsonConfiguration.nudgeTime ) ) {
                this.nudgeTime = jsonConfiguration.nudgeTime;
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "nudgeTime" );
            }

            if ( this.nudgeTime <= 0 ) {
                throw new Error( "symbolMatrixNudgeAnimator: 'nudgeTime' must be greater than 0." );
            }
        }
    }

    // Auto-register for factory creation.
    Zen.Factory.register( SymbolMatrixNudgeAnimatorConfig, "symbolMatrixNudgeAnimatorConfig" );
}