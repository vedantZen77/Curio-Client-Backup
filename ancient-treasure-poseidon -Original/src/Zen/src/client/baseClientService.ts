/// <reference path="../core/baseNameable.ts" />

module Zen {

    /**
     * Base client service provider, which is used to integrate with client services (V, for example)
     */
    export abstract class BaseClientService extends BaseNameable implements IMessageHandler {

        /**
         * The name of the service
         */
        public readonly name: string;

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
         * @param integrationName The integration name (ASF, Quantum, etc) of the provider
         */
        public constructor( name: string ) {
            super( name );

            this.isReady = false;
        }

        /**
         * Register this service provider
         */
        public abstract register(): void;

        /**
         * The service provider's message handler
         * @param msg The message to be handled
         */
        public abstract onMessage( msg: IMessage ): boolean;
    }
}