module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixRemoveAnimatorConfig's configuration.
     */
    export class SymbolMatrixRemoveAnimatorConfig extends BaseSymbolMatrixAnimatorConfig {

        /** 
         * The time after starting the symbol remove animation that the symbol will be pooled.  This should generally be
         * set to the duration of the remove animation, so that the animation fully plays before the symbol is pooled.
         * This can be just a number, or a dictionary of numbers, and that should correspond with whether an "animation key"
         * is used for the remove animation.  If no key is used (there is only a single remove animation), then this value
         * should just be a number.  If keys are used (to introduce context-specific remove animations), then this value
         * should be a dictionary of numbers, keyed by the animation key.
         */
        public poolDelay: number | Dictionary<number>;

        /**
         * (Optional) The remove animation key to use for removed symbols.
         * If a subclass overrides getAnimationKeyForRemoveAnimation(), that will take priority over this setting.
         */
        public defaultRemoveAnimationKey: Zen.DynamicConfigValue<string>;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration 
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.poolDelay ) ) {
                this.poolDelay = jsonConfiguration.poolDelay;
            } else {
                throw new MissingConfigFieldError( this, "SymbolMatrixRemoveAnimatorConfig", "poolDelay" );
            }

            this.defaultRemoveAnimationKey = new Zen.DynamicConfigValue( jsonConfiguration.defaultRemoveAnimationKey );
        }
    }

    // Auto-register for factory creation.
    Zen.Factory.register( SymbolMatrixRemoveAnimatorConfig, "symbolMatrixRemoveAnimatorConfig" );
}