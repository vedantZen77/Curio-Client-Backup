module Zen.Slots {

    /**
     * Represents an individual timing configuration for a mode->phase combination.
     * For example "default"->"insert" or "quick"->"start".
     */
    export interface ISymbolMatrixTimingConfig {

        /**
         * Populates the configuration from json.
         * @param jsonConfiguration 
         */
        populateFromJson( jsonConfiguration: any ): void;
    }
}