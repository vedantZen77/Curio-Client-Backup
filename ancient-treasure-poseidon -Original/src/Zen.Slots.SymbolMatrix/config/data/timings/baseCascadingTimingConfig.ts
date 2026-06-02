/// <reference path="../../../enums/symbolMatrixTimingConfigTypes.ts" />

module Zen.Slots {

    /**
     * Represents the timing configuration for a phase of a cascading symbol matrix.
     */
    export class BaseCascadingTimingConfig implements ISymbolMatrixTimingConfig, Zen.IFactoryProduct {

        /** Dictionary of time configs */
        private _times: Dictionary<number | Dictionary<number>> = {};

        /** (Optional) The max preferred delay of the symbol with the highest delay from the start of the phase. */
        public maxPreferredTotalDelay: number;

        /**
         * (Optional) The threshold delay for which delays above this value can be lowered to comply with the max
         * preferred total delay.  Delays under this value will never be lowered.  Delays above this value can be lowered
         * only to this value, and not below it.  The total overrage of all symbols above the threshold is reduced as a whole
         * to bring the max total delay down to the preferred delay (if possible).  For example, if the max preferred total
         * delay is 5.0, and the max actual total delay is 5.4, there is 0.4 of overrage.  If the threshold delay is 0.5,
         * and there are only two symbols with delta delays (the delay from the previous symbol, not from the start of the
         * phase) above that, say 0.7 and 0.9, they are the only ones eligible for delay reduction.  Since they have 0.6 of
         * overrage together ( (0.7 - 0.5) + (0.9 - 0.5) ), 0.4 of that 0.6 available overrage will be removed, and it will be
         * prorated among the eligible symbols.  Since the 0.9 symbol has double the overrage, it will get double the reduction.
         * The 0.7 symbol will get 0.13333 reduction, and the 0.9 symbol will get 0.26666 reduction (for a total of 0.4 reduction).
         * So, the final delays will be 0.56666 and 0.63333 (the second symbol still has double the overrage above the threshold).
         * If this value is not configured, but `maxPreferredTotalDelay` is, this value will be treated as 0 (all delays would be
         * eligible for reduction).
         */
        public thresholdDelayForMaxPreferredTotalDelayCompliance: number;

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixTimingConfigTypes.CASCADING_BASE;
        }

        /**
         * Applies parameters to this factory product.
         * @param params The parameters to populate this instance from.
         */
        public applyParams( params: any ): void {
            this.populateFromJson( params );
        }

        /**
         * Returns the time config for a particular type of time.
         * @param timeType The time type (see SymbolMatrixTimeTypes)
         * @returns The time config
         */
        public getTimeConfig( timeType: string ): number | Dictionary<number> {
            if ( Zen.Utilities.exists( this._times ) ) {
                let timeConfig = this._times[timeType];
                if ( Zen.Utilities.exists( timeConfig ) ) {
                    return timeConfig;
                }
            }

            return 0;
        }

        /**
         * Populates this configuration from the provided JSON object.
         * @param jsonConfiguration The JSON object to populate this configuration from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            this._times = jsonConfiguration.times;

            this.maxPreferredTotalDelay = jsonConfiguration.maxPreferredTotalDelay;
            this.thresholdDelayForMaxPreferredTotalDelayCompliance = jsonConfiguration.thresholdDelayForMaxPreferredTotalDelayCompliance;

            // Default thresholdDelayForMaxPreferredTotalDelayCompliance to 0 if maxPreferredTotalDelay is configured
            if ( Utilities.exists( this.maxPreferredTotalDelay ) && !Utilities.exists( this.thresholdDelayForMaxPreferredTotalDelayCompliance ) ) {
                this.thresholdDelayForMaxPreferredTotalDelayCompliance = 0.0;
            }
        }
    }

    // Auto-register this factory product.
    Zen.Factory.register( BaseCascadingTimingConfig, SymbolMatrixTimingConfigTypes.CASCADING_BASE );
}