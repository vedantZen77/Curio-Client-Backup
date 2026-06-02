module Zen.Slots {

    /**
     * The configuration for a animator which tweens all symbols in a symbol group a given offset.
     */
    export class SymbolMatrixTweenAnimatorConfig extends BaseSymbolMatrixAnimatorConfig {

        /**
         * The duration of the tween.
         */
        public duration: number = 0;

        /**
         * The name of the easing function to be used.
         */
        public ease: string = Zen.Interpolate.EASE_OUT;

        /**
         * The delay in seconds to apply between each symbol starting its tween.
         */
        public delayBetweenSymbols: number = 0;

        /**
         * The fields that should be tweened to the given values.
         */
        public to: TweenTargets;

        /**
         * Available options which the tween can be configured with.
         */
        public options: ITweenOptions = {};

        /**
         * If true, attached cells will be iterated in reverse when generating their tweens.
         */
        public reverse: boolean = true;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration The configuration to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, ["duration", "to"] );
            this.retrieveOptionalFields( jsonConfiguration, ["ease", "delayBetweenSymbols", "options", "reverse"] );

            this.ease = this.ease.toUpperCase();
        }
    }

    // Auto-register for factory creation.
    Zen.Factory.register( SymbolMatrixTweenAnimatorConfig, "symbolMatrixTweenAnimatorConfig" );
}