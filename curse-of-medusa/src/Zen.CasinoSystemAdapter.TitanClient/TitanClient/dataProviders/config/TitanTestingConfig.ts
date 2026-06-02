/// <reference path="ITitanExperiment.ts" />

module Zen.CasinoSystemAdapter {
    /**
     * Config container for A/B testing
     */
    export class TitanTestingConfig {

        /**
         * The name of the A/B testing experiment config file
         */
        public static readonly CONFIG_FILE: string = "experimentConfig.json";

        /**
         * Whether to use the Titan API or not.
         * If explicitly set to FALSE, will not call the Titan API and just accept
         * the option configured to be "control" the only available setting
         */
        public useApi: boolean = true;

        /**
         * Dictionary of default variant IDs for a given experiment ID
         */
        public experimentDefinitions: ITitanExperiment[] = [];

        /**
         * The class constructor
         */
        public constructor( jsonConfig: any ) {
            if ( Utilities.exists( jsonConfig.useApi ) ) {
                this.useApi = Boolean( jsonConfig.useApi );
            }

            if ( Utilities.exists( jsonConfig.experimentDefinitions ) ) {
                this.experimentDefinitions = jsonConfig.experimentDefinitions;
            }
        }
    }
}