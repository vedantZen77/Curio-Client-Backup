/// <reference path="ITitanVariant.ts" />

module Zen.CasinoSystemAdapter {
    /**
     * Config definition for a Titan A/B testing experiment
     */
    export interface ITitanExperiment {
        /**
         * The experiment label, or "experimentLabel" in Titan
         */
        experimentKey: string;

        /**
         * The list of available variants
         */
        variants: ITitanVariant[];

        /**
         * The key to use to report analytics during "Game_Ready"
         */
        analyticsKey: string;

        /**
         * The experiment intance ID, returned by Titan API
         * DEFINED INTERNALLY; NOT IN CONFIG.
         */
        experimentInstanceId: number;

        /**
         * The experiment's active variant, returned by Titan as "variantLabel"
         * DEFINED INTERNALLY; NOT IN CONFIG.
         */
        activeVariantKey: string;
    }
}