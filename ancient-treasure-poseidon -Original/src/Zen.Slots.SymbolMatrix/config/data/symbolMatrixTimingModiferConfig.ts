module Zen.Slots {

    /**
     * Used to modify a time/duration of the phase config this is attached to in a dynamic way.
     * This modifier starts at the first call index and interpolates its tween time to the last index,
     * using the provided ease. The calculated amount here is then multiplied against the original
     * tween time.
     */
    export class SymbolMatrixTimingModiferConfig {

        /**
         * The start of the modifier amount. Required.
         */
        public start: number;

        /**
         * The end of the modifier amount. Required.
         */
        public end: number;

        /**
         * The eased to be used. Required. Default: LINEAR
         */
        public ease: string = Zen.Interpolate.LINEAR;

        /**
         * Populates this configuration from the provided JSON.
         * @param jsonConfiguration The JSON to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( !Utilities.exists( jsonConfiguration.start ) ) {
                throw new MissingConfigFieldError( this, undefined, "start" );
            }
            this.start = Number( jsonConfiguration.start );

            if ( !Utilities.exists( jsonConfiguration.end ) ) {
                throw new MissingConfigFieldError( this, undefined, "end" );
            }
            this.end = Number( jsonConfiguration.end );

            if ( !Utilities.exists( jsonConfiguration.ease ) ) {
                throw new MissingConfigFieldError( this, undefined, "ease" );
            }
            this.ease = String( jsonConfiguration.ease );
        }
    }
}