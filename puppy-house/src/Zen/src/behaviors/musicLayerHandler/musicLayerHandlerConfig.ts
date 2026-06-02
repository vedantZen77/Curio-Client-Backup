module Zen {

    /**
     * Config class for the MusicLayerHandler
     */
    export class MusicLayerHandlerConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * Descriptions of the different tiers
         */
        public tiers: IMusicLayerTierConfigCollection;

        /**
         * Raw definiton of each tier profile that decides conditions for groups of tiers.
         */
        public tierProfiles: IMusicTierProfileDefinition[];

        /**
         * Optional. If true, each tier will fade out one by one until finally reaching tier 0. Each tier's
         * fade time will be subtracted from the previous tier to determine the new overall fade time when
         * descending into it in this way.
         * 
         * Defaults to false.
         */
        public fadeByTier: boolean;

        /**
         * What messages will pause the fade timer.
         */
        public pauseTimerMessages: string[];

        /**
         * What messages will resume the fade timer.
         */
        public playTimerMessages: string[];

        /**
         * Whether the music tiers sustain where they are through profile transitions.
         * 
         * Defaults to false.
         */
        public sustainThroughTransitions: boolean;

        /**
         * If false, any triggering of a non-base tier will refresh the current tier's fade timer (legacy behavior).
         * If true, the triggering of a lower tier will not refresh the current tier's fade timer.
         * 
         * Defaults to false.
         */
        public refreshCurrentTierOnlyOnSameTierTrigger: boolean;

        /**
         * How long in seconds will the clips of a tier take to fade to muted, if not provided.
         */
        public defaultTierFadeOutDuration: number;

        /**
         * How long in seconds will the clips of a tier take to fade to full volume, if not provided.
         */
        public defaultTierFadeInDuration: number;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.fadeByTier = jsonConfiguration.fadeByTier;
            this.retrieveRequiredFields( jsonConfiguration, ["tiers", "tierProfiles", "defaultTierFadeInDuration", "defaultTierFadeOutDuration"] );

            if ( Zen.Utilities.exists( jsonConfiguration.playTimerMessages ) ) {
                this.playTimerMessages = jsonConfiguration.playTimerMessages.slice();
            }

            if ( Zen.Utilities.exists( jsonConfiguration.pauseTimerMessages ) ) {
                this.pauseTimerMessages = jsonConfiguration.pauseTimerMessages.slice();
            }

            this.sustainThroughTransitions = jsonConfiguration.sustainThroughTransitions ?? false;
            this.refreshCurrentTierOnlyOnSameTierTrigger = jsonConfiguration.refreshCurrentTierOnlyOnSameTierTrigger ?? false;
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( MusicLayerHandlerConfig, MusicLayerHandler, "musicLayers" ) );
}