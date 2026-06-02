/**
 * Definitions for A/B testing
 */
 module Zen.ABTesting {

    /**
     * Data manager keys specific to A/B testing in the casino adapter
     */
    export enum ABTestingData {
        /**
         * Returns the active variant ID for an experiment
         * @param {string} param The key of the experiment
         * @type {string} The experiment's chosen variant
         */
        EXPERIMENT_VARIANT = "Zen.ABTesting.ABTestingData.EXPERIMENT_VARIANT",
    }
}