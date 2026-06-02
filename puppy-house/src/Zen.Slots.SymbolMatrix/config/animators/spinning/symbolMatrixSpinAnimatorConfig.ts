module Zen.Slots {

    /**
     * The public interface for a SpinningSymbolMatrixAnimator's configuration.
     */
    export class SymbolMatrixSpinAnimatorConfig extends BaseSymbolMatrixAnimatorConfig implements ISymbolMatrixAnimatorConfig {

        /**
         * Animator's spin parameters.
         */
        public spin: SymbolMatrixSpinAnimatorSpinConfig;

        /**
         * Animator's turbo spin parameters.
         */
        public turboSpin: SymbolMatrixSpinAnimatorSpinConfig;

        /**
         * Animator's breath parameters.
         */
        public breathe: SymbolMatrixSpinAnimatorBreatheBounceConfig;

        /**
         * Animator's bounce parameters.
         */
        public bounce: SymbolMatrixSpinAnimatorBreatheBounceConfig;

        /**
         * Animator's deceleration parameters, which can optionally cause the animator's
         * spin to decelerate.
         */
        public deceleration: SymbolMatrixSpinAnimatorDecelerationConfig;

        /**
         * How many additional shifts should be performed on stopping.
         * Used for games where we must spin valid symbols into the padding below the viz area.
         * One example that needs this is jumbo blocks that are not cut to the viz area and must spin into that padded area.
         */
        public numExtraShiftsUntilStop: Zen.DynamicConfigValue<number>;

        /**
         * When a reel's clock expires and it's time to start the stopping process, there is some variability in how far the reel
         * must move to land, which is based on how much each symbol is offset relative to its cell at the time the clock
         * expired.
         * 
         * For example, if 5 shifts are required, this means that the reel must move anywhere between ~4.0001 and ~4.9999 symbols
         * before it lands.  This variability in the distance remaining causes a variability in the time remaining.
         * 
         * If this option is true, then when the reel begins the stopping process and calculates the remaining shifts, its speed
         * will be adjusted so that it takes an amount of time that it would've taken if the symbols were exactly offset by half
         * a symbol.  So, in the example above, if the reel only needs to move 4.3 symbols, its speed will be multiplied by 4.3/4.5,
         * slightly slowing it down, so it takes the amount of time it would've taken to move 4.5 symbols if its speed had not been
         * adjusted.  If it needs to move 4.7 symbols, its speed would be multiplied by 4.7/4.5 to speed it up slightly.
         * 
         * This greatly improves the cadence of the reel stops (e.g., the land sounds), with the only remaining variability being
         * due to a finite frame rate.
         * 
         * If not configured, it as treated as false.
         */
        public adjustSpeedForConsistentStopTime: DynamicConfigValue<boolean>;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Name
            if ( Zen.Utilities.exists( jsonConfiguration.name ) ) {
                this.name = String( jsonConfiguration.name );
            } else {
                throw new Zen.MissingConfigFieldError( this, "SymbolMatrixSpinAnimatorConfig", "name" );
            }

            // Type
            if ( Zen.Utilities.exists( jsonConfiguration.type ) ) {
                this.type = String( jsonConfiguration.type );
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "type" );
            }

            // Spin
            if ( Zen.Utilities.exists( jsonConfiguration.spin ) ) {
                this.spin = new SymbolMatrixSpinAnimatorSpinConfig();
                this.spin.populateFromJson( jsonConfiguration.spin );
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "spin" );
            }

            // TurboSpin
            if ( Zen.Utilities.exists( jsonConfiguration.turboSpin ) ) {
                this.turboSpin = new SymbolMatrixSpinAnimatorSpinConfig();
                this.turboSpin.populateFromJson( jsonConfiguration.turboSpin );
            }

            // Breathe
            if ( Zen.Utilities.exists( jsonConfiguration.breathe ) ) {
                this.breathe = new SymbolMatrixSpinAnimatorBreatheBounceConfig();
                this.breathe.populateFromJson( jsonConfiguration.breathe );
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "breathe" );
            }

            // Bounce
            if ( Zen.Utilities.exists( jsonConfiguration.bounce ) ) {
                this.bounce = new SymbolMatrixSpinAnimatorBreatheBounceConfig();
                this.bounce.populateFromJson( jsonConfiguration.bounce );
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "bounce" );
            }

            // Deceleration
            if ( Zen.Utilities.exists( jsonConfiguration.deceleration ) ) {
                this.deceleration = new SymbolMatrixSpinAnimatorDecelerationConfig();
                this.deceleration.populateFromJson( jsonConfiguration.deceleration );
            }

            // Extra Shifts
            this.numExtraShiftsUntilStop = new DynamicConfigValue<number>( jsonConfiguration.numExtraShiftsUntilStop ?? 0 );

            // Adjust speed for consistent stop time
            this.adjustSpeedForConsistentStopTime = new DynamicConfigValue<boolean>( jsonConfiguration.adjustSpeedForConsistentStopTime ?? false );
        }
    }

    // Auto-register for factory creation.
    Zen.Factory.register( SymbolMatrixSpinAnimatorConfig, "symbolMatrixSpinAnimatorConfig" );
}
