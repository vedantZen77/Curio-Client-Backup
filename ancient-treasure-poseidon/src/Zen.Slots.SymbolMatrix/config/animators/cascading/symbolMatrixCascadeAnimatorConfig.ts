module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixCascadeAnimatorConfig's configuration.
     */
    export class SymbolMatrixCascadeAnimatorConfig extends BaseSymbolMatrixAnimatorConfig {

        /**
         * The name of the easing function to be used. Default: EASE_OUT
         */
        public ease: string = Zen.Interpolate.EASE_OUT;

        /**
         * (Optional) The animation key to use for the cascade animation state.
         * If a subclass overrides getAnimationKeyForCascadeAnimation(), that will take priority over this setting.
         */
        public defaultCascadeAnimationKey: Zen.DynamicConfigValue<string>;

        /**
         * (Optional) The animation key to use for the land animation state.
         * If a subclass overrides getAnimationKeyForLandAnimation(), that will take priority over this setting.
         */
        public defaultLandAnimationKey: Zen.DynamicConfigValue<string>;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration 
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveOptionalFields( jsonConfiguration, ["ease"] );

            this.defaultCascadeAnimationKey = new Zen.DynamicConfigValue( jsonConfiguration.defaultCascadeAnimationKey );
            this.defaultLandAnimationKey = new Zen.DynamicConfigValue( jsonConfiguration.defaultLandAnimationKey );
        }
    }

    // Auto-register for factory creation.
    Zen.Factory.register( SymbolMatrixCascadeAnimatorConfig, "symbolMatrixCascadeAnimatorConfig" );
}