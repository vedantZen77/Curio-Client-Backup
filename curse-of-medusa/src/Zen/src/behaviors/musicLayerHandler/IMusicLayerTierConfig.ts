module Zen {
    /**
     * Represents the configuration of the music layer tiers
     */
    export interface IMusicLayerTierConfigCollection {
        [tierName: string]: IMusicLayerTierConfig;
    }

    /**
     * Represents the configuration of a single music layer tier
     */
    export interface IMusicLayerTierConfig {

        /**
         * The list of clips involved in this layer
         */
        clips: string[];

        /**
         * (Optional, at least for base tiers) The duration in seconds to hold before fading when not dropping to it from a higher tier
         */
        fadeTime?: number;

        /**
         * (Optional, at least for base tiers) The duration in seconds to hold before fading after dropping from a higher tier
         */
        fadeTimeAfterDroppingFromHigherTier?: number;

        /**
         * (Optional) How long in seconds will the clips take to fade to muted
         * Will default to MusicLayerHandlerConfig.defaultTierFadeOutDuration if missing
         */
        clipFadeOutDuration?: number;

        /**
         * (Optional) How long in seconds will the clips take to fade to full volume
         * Will default to MusicLayerHandlerConfig.defaultTierFadeOutDuration if missing
         */
        clipFadeInDuration?: number;

        /**
         * (Optional, at least for base tiers) Configuration for an IConditional that determines if this tier is hit
         * This is turned into a concrete conditional by the behaviour during initilization
         */
        triggerConditions?: IConditionalDefinition;
    }
}