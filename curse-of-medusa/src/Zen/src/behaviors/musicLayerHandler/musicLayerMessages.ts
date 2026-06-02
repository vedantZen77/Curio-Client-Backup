module Zen {
    /**
     * Messages sent by MusicLayerHandler.ts
     */
    export enum MusicLayerMessage {

        /**
         * Message sent when a tier is introduced.
         * New current Tier index will be passed as the parcel
         */
        ON_TIER_TRIGGERED_MESSAGE = "Zen.MusicLayerMessage.ON_TIER_TRIGGERED",

        /**
         * Prefix of message sent when a tier is introduced.
         * Will concat with a 0 based index of new win tier.
         * EX. "Zen.MusicLayerMessage.ON_TIER_TRIGGERED_0"
         */
        ON_TIER_TRIGGERED_MESSAGE_PREFIX = "Zen.MusicLayerMessage.ON_TIER_TRIGGERED_",

        /**
         * Message sent when a tier is removed.
         * Previous tier index will be passes as the parcel
         */
        ON_TIER_OUTRO_MESSAGE = "Zen.MusicLayerMessage.ON_TIER_OUTRO",

        /**
         * Prefix of message sent when a tier is removed.
         * Will concat with a 0 based index of previous win tier.
         * EX. "Zen.MusicLayerMessage.ON_TIER_OUTRO_0"
         */
        ON_TIER_OUTRO_MESSAGE_PREFIX = "Zen.MusicLayerMessage.ON_TIER_OUTRO_",
    }
}