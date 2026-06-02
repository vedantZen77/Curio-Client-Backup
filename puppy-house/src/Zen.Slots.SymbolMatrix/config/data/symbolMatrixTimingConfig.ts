module Zen.Slots {

    /**
     * Represents the configuration of symbol matrix timing configurations, organized by mode->phase.
     */
    export class SymbolMatrixModeTimingConfig {

        private _phaseTimingConfigs: Dictionary<ISymbolMatrixTimingConfig> = {};

        /**
         * Gets a phase timing config by name
         * @param name The name of the phase
         * @returns The phase timing config
         */
        public getPhaseTimingConfig( name: string ): ISymbolMatrixTimingConfig {
            return this._phaseTimingConfigs[name];
        }

        /**
         * Populates this configuration from the provided JSON object.
         * @param jsonConfiguration The JSON object to populate this configuration from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            for ( let key of Object.keys( jsonConfiguration ) ) {
                let jsonPhaseTimingConfig = jsonConfiguration[key];
                if ( Zen.Utilities.exists( jsonPhaseTimingConfig.type ) ) {
                    this._phaseTimingConfigs[key] =
                        Zen.Factory.create( jsonPhaseTimingConfig.type, jsonPhaseTimingConfig ) as unknown as ISymbolMatrixTimingConfig;
                } else {
                    throw new MissingConfigFieldError( this, key + " (ISymbolMatrixTimingConfig)", "type" );
                }
            }
        }
    }
}