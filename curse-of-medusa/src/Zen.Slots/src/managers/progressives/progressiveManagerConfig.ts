module Zen.Slots {

    /**
     * Configuration for the progressive manager.
     */
    export class ProgressiveManagerConfig {

        /** The features where this progressive manager should be allowed to update. Required. */
        public allowedFeatures: string[];

        /** Messages which can trigger a progressive update request. Optional. */
        public updateTriggerMessages: string[];

        /** Configuration for individual progressive counters. Required. */
        public progressiveCounters: ProgressiveCounterConfig[] = [];

        /**
         * Populates this config from the provided JSON object.
         * @param jsonConfiguration The JSON configuration to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( Utilities.exists( jsonConfiguration.allowedFeatures ) ) {
                this.allowedFeatures = jsonConfiguration.allowedFeatures as string[];
            } else {
                throw new MissingConfigFieldError( this, "ProgressiveManagerConfig", "allowedFeatures" );
            }

            if ( Utilities.exists( jsonConfiguration.updateTriggerMessages ) ) {
                this.updateTriggerMessages = jsonConfiguration.updateTriggerMessages as string[];
            }

            if ( Utilities.exists( jsonConfiguration.progressiveCounters ) ) {
                this.progressiveCounters = [];
                for ( let pcc of jsonConfiguration.progressiveCounters ) {
                    let pc: ProgressiveCounterConfig = new ProgressiveCounterConfig();
                    pc.populateFromJson( pcc );
                    this.progressiveCounters.push( pc );
                }
            } else {
                throw new MissingConfigFieldError( this, "ProgressiveManagerConfig", "progressiveCounters" );
            }
        }
    }
}