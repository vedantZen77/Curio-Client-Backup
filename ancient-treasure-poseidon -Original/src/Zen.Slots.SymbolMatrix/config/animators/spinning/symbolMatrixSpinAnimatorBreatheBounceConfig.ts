module Zen.Slots {

    /**
     * The configuration for a SpinningSymbolMatrixAnimator's breathe/bounce parameters.
     */
    export class SymbolMatrixSpinAnimatorBreatheBounceConfig extends BaseConfig {

        /**
         * The duration of time this animation step should take to perform.
         */
        public duration: number = 0;

        /**
         * The name of the easing function to be used.
         */
        public ease: string = Zen.Interpolate.EASE_OUT;

        /**
         * The amount of positional offset that will be applied.
         */
        public distance: Zen.Vector3 = Zen.Vector3.zero;

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration The configuration to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            this.retrieveOptionalFields( jsonConfiguration, ["duration", "ease", "options"] );
            this.retrieveOptionalFields( jsonConfiguration, ["distance"], ( fieldValue ) => Zen.Vector3.fromJson( fieldValue ) );
        }
    }
}