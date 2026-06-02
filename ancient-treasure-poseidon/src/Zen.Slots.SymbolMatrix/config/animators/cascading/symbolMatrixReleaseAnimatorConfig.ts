module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixReleaseAnimatorConfig's configuration.
     */
    export class SymbolMatrixReleaseAnimatorConfig extends BaseSymbolMatrixAnimatorConfig {

        /**
         * The amount of displacement to apply when animating the release.
         */
        public offset: Zen.Vector3;

        /**
         * The name of the easing function to be used. Default: EASE_OUT
         */
        public ease: string = Zen.Interpolate.EASE_OUT;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration 
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.offset ) ) {
                this.offset = Zen.Vector3.fromJson( jsonConfiguration.offset );
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "offset" );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.ease ) ) {
                this.ease = jsonConfiguration.ease;
            }
        }
    }

    // Auto-register for factory creation.
    Zen.Factory.register( SymbolMatrixReleaseAnimatorConfig, "symbolMatrixReleaseAnimatorConfig" );
}