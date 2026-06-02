/// <reference path="../core/baseNameable.ts" />

module Zen {

    /**
     * Base game service provider, which is used to integrate with game services (ASF, for example)
     */
    export abstract class BaseGameService extends BaseNameable implements IGameService {

        /**
         * The name of the service
         */
        public readonly name: string;

        /**
         * The type of the service
         */
        public readonly serviceType: string;

        /**
         * Flag to define whether this service is listening to requests.
         */
        public isListening: boolean = true;

        /**
         * Flag to define whether this service is ready for use
         */
        public isReady: boolean;

        /**
         * The game service provider constructor
         * @param name The name of the provider
         * @param serviceType The service type name (ASF, Quantum, etc) of the provider.
         */
        public constructor( name: string, serviceType: string ) {
            super( name );
            this.serviceType = serviceType;
            this.isReady = false;
        }

        // *******************************************************************************

        /**
         * Configure this service provider
         * @param json The JSON configuration file
         */
        public abstract configureFromJSON( json: any ): void;

        /**
         * Activates the service provider
         */
        public abstract activate(): void;
    }
}