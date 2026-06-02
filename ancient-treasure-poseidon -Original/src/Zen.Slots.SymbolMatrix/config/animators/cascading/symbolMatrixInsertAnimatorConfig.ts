module Zen.Slots {

    /**
     * The public interface for the configuration of a symbol matrix insert animator.
     */
    export class SymbolMatrixInsertAnimatorConfig extends BaseSymbolMatrixAnimatorConfig {

        /**
         * The amount of displacement to apply when animating the insert.
         */
        public offset: Zen.Vector3;

        /**
         * The name of the easing function to be used. Default: EASE_OUT
         */
        public ease: string = Zen.Interpolate.EASE_OUT;

        /**
         * A number which is multiplied by the symbol size, then further multiplied by the
         * index offset of this animator to stretch out the reset position along the provided axis.
         * Axes which should not scale should be set to 0.
         */
        public resetSymbolSizeMultiplier: Vector3;

        /**
         * (Optional) The animation state to apply to symbols upon insertion.
         */
        public animationStateUponInsertion: string;

        /**
         * (Optional) The insert animation key to use for inserted symbols.
         * If a subclass overrides getAnimationKeyForInsertAnimation(), that will take priority over this setting.
         */
        public defaultInsertAnimationKey: string;

        /**
         * (Optional) The land animation key to use for inserted symbols.
         * If a subclass overrides getAnimationKeyForLandAnimation(), that will take priority over this setting.
         */
        public defaultLandAnimationKey: string;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration 
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, ["offset"], ( fieldValue: any ) => Zen.Vector3.fromJson( fieldValue ) );
            this.retrieveOptionalFields( jsonConfiguration, ["resetSymbolSizeMultiplier"], ( fieldValue: any ) => Zen.Vector3.fromJson( fieldValue ) );
            this.retrieveOptionalFields( jsonConfiguration, ["ease", "animationStateUponInsertion", "defaultInsertAnimationKey", "defaultLandAnimationKey"] );
        }
    }

    // Auto-register for factory creation.
    Zen.Factory.register( SymbolMatrixInsertAnimatorConfig, "symbolMatrixInsertAnimatorConfig" );
}