module Zen {

    /**
     * Interface for configurable objects that implement the "configureFromJSON" mechanism.
     */
    export interface IConfigurable {

        /**
         * Configure this object with the JSON Object provided
         * @param json The JSON object to use
         */
        configureFromJSON( json: any ): void;
    }
}