/// <reference path="../../../enums/symbolMatrixTimingConfigTypes.ts" />

module Zen.Slots {

    /**
     * Represents the timing configuration for a phase of a spinning symbol matrix.
     */
    export class BaseSpinningTimingConfig implements ISymbolMatrixTimingConfig, Zen.IFactoryProduct {

        /** 
         * The amount of time in seconds each symbol group should wait, 
         * in order of groups, before beginning the corresponding action. Required. 
         */
        public groupDelays: number[];

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixTimingConfigTypes.SPINNING_BASE;
        }

        /**
         * Applies parameters to this factory product.
         * @param params The parameters to populate this instance from.
         */
        public applyParams( params: any ): void {
            this.populateFromJson( params );
        }

        /**
         * Populates this configuration from the provided JSON object.
         * @param jsonConfiguration The JSON object to populate this configuration from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( Zen.Utilities.exists( jsonConfiguration.groupDelays ) ) {
                this.groupDelays = jsonConfiguration.groupDelays as number[];
            } else {
                throw new MissingConfigFieldError( this, "BaseSpinningTimingConfig", "groupDelays" );
            }
        }
    }

    // Auto-register this factory product.
    Zen.Factory.register( BaseSpinningTimingConfig, SymbolMatrixTimingConfigTypes.SPINNING_BASE );
}