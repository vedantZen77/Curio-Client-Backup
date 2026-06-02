module Zen {

    /**
     * Interface for game services (ASF, for example)
     */
    export interface IGameService {

        /**
         * The adapter name
         */
        readonly name: string;

        /**
         * The type of the service
         */
        readonly serviceType: string;

        /**
         * Activates the service
         */
        activate(): void;

        /**
         * Configures the service from a JSON file
         * @param json The JSON configuration
         */
        configureFromJSON( json: any ): void;
    }
}