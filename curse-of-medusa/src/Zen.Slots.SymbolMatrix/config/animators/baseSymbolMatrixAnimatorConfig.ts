module Zen.Slots {

    /**
     * The base configuration for a symbol matrix animator configuration.
     */
    export class BaseSymbolMatrixAnimatorConfig extends BaseConfig implements ISymbolMatrixAnimatorConfig {

        /**
         * Animator name.
         */
        public name: string;

        /**
         * Config type.
         */
        public type: string;

        /**
         * Animator config type.
         */
        public animatorType: string;

        /**
         * Direction. Default: down (0,1,0)
         */
        public direction: Vector3;

        /**
         * If provided, this animator will attempt to automatically create a new animator using the config with this name
         * that runs against the same symbol group on the same matrix.
         */
        public onCompleteAnimator: string;

        /**
         * Timing mode names. Maps to the timing profiles to use when this animator is in the
         * associated mode.
         */
        public timingModes: any = {
            default: SymbolMatrixModes.DEFAULT,
            quickSpin: SymbolMatrixModes.QUICK_SPIN,
            quickStop: SymbolMatrixModes.QUICK_STOP,
            anticipation: SymbolMatrixModes.ANTICIPATION,
            anticipationQuick: SymbolMatrixModes.ANTICIPATION_QUICK,
        };

        /**
         * If configured, the animator will tell the symbol matrix to move the symbols controlled
         * by the animator to the appropriate symbol container when the animation starts.
         */
        public symbolContainerOnAnimatorStart: string;

        /**
         * If configured, the animator will tell the symbol matrix to move the symbols controlled
         * by the animator to the appropriate symbol container when the animation completes.
         */
        public symbolContainerOnAnimatorComplete: string;

        /**
         * Calls populateFromJson, which populates the configuration from json.
         * @param params The JSON to configure from.
         */
        public applyParams( params: any ): void {
            this.populateFromJson( params );
        }

        /**
         * Populates this configuration object from the provided json definition.
         * @param jsonConfiguration The JSON to configure from.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            this.retrieveRequiredFields( jsonConfiguration, ["name", "type", "animatorType"] );
            this.retrieveOptionalFields( jsonConfiguration, ["onCompleteAnimator", "symbolContainerOnAnimatorStart", "symbolContainerOnAnimatorComplete"] );

            // Direction
            if ( Zen.Utilities.exists( jsonConfiguration.direction ) ) {
                this.direction = Zen.Vector3.fromJson( jsonConfiguration.direction );
                this.direction.normalize();
            } else {
                this.direction = new Zen.Vector3( 0, 1, 0 );
            }

            // Timings
            if ( Zen.Utilities.exists( jsonConfiguration.timingModes ) ) {
                this.timingModes = { ...this.timingModes, ...jsonConfiguration.timingModes };
            }
        }
    }
}