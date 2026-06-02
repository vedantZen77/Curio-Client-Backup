module Zen.CasinoSystemAdapter {
    /**
     * Config definition for a Titan A/B testing experiment
     */
    export interface ITitanVariant {
        /**
         * The variant key, or "variantLabel" in Titan
         */
        variantKey: string;

        /**
         * TRUE if this is the "control", or default selection
         */
        isControl: boolean;

        /**
         * The variant intance ID, returned by Titan only for the active variant
         * DEFINED INTERNALLY; NOT IN CONFIG.
         */
        variantId: number;
    }
}