/// <reference path="../../interfaces/dataServices/IDataConsumer.ts" />
/// <reference path="../../interfaces/dataServices/IDataContainer.ts" />
/// <reference path="../../interfaces/dataServices/IDataProvider.ts" />

module Zen {

    /**
     * Static data manager that handles sending and receiving requests for data to
     * all the registered providers or consumers
     */
    export class DataManager {

        private static _consumers: IDataConsumer[] = [];

        private static _providers: IDataProvider[] = [];

        private static _cachedProviders: Dictionary<IDataProvider> = {};

        /**
         * Destroy all containers safely
         */
        public static destroy(): void {
            let consumerList = DataManager._consumers;
            DataManager._consumers = undefined;

            let providerList = DataManager._providers;
            DataManager._providers = undefined;

            if ( consumerList !== undefined ) {
                for ( let consumer of consumerList ) {

                    // If it's ALSO a provider, unregister it before we try to destroy it twice.
                    if ( providerList !== undefined ) {
                        let index = providerList.indexOf( ( consumer as unknown ) as IDataProvider );
                        if ( index >= 0 ) {
                            providerList.splice( index, 1 );
                        }
                    }

                    consumer.destroy();
                }
            }

            if ( providerList !== undefined ) {
                for ( let provider of providerList ) {
                    provider.destroy();
                }
            }
        }

        /**
         * Register a new consumer
         * @param consumer The consumer
         */
        public static registerConsumer( consumer: IDataConsumer ): void {
            if ( DataManager._consumers.indexOf( consumer ) >= 0 ) {
                throw new Error( "DataManager.registerConsumer: Consumer already registered - " + consumer.name );
            } else {
                DataManager._consumers.push( consumer );
            }
        }

        /**
         * Register a new provider
         * @param provider The provider
         */
        public static registerProvider( provider: IDataProvider ): void {
            if ( DataManager._providers.indexOf( provider ) >= 0 ) {
                throw new Error( "DataManager.registerProvider: Provider already registered - " + provider.name );
            } else {
                DataManager._providers.push( provider );
            }
        }

        /**
         * Register a new container (both provider and consumer)
         * @param container The container
         */
        public static registerContainer( container: IDataContainer ): void {
            DataManager.registerProvider( container as IDataProvider );
            DataManager.registerConsumer( container as IDataConsumer );
        }

        /**
         * Unregister a consumer
         * @param consumer The consumer
         */
        public static unregisterConsumer( consumer: IDataConsumer ): void {
            if ( DataManager._consumers !== undefined ) {
                let index = DataManager._consumers.indexOf( consumer );
                if ( index >= 0 ) {
                    DataManager._consumers.splice( index, 1 );
                }
            }
        }

        /**
         * Unregister a provider
         * @param provider The provider
         */
        public static unregisterProvider( provider: IDataProvider ): void {
            if ( DataManager._providers !== undefined ) {
                let index = DataManager._providers.indexOf( provider );
                if ( index >= 0 ) {
                    DataManager._providers.splice( index, 1 );

                    // Remove all cached references to the proivder being unregistered
                    for ( let propertyKey in this._cachedProviders ) {
                        if ( this._cachedProviders.hasOwnProperty( propertyKey ) ) {
                            if ( this._cachedProviders[propertyKey] === provider ) {
                                delete this._cachedProviders[propertyKey];
                            }
                        }
                    }
                }
            }
        }

        /**
         * Unregisters a container (both provider and consumer)
         * @param container The container
         */
        public static unregisterContainer( container: IDataContainer ): void {
            DataManager.unregisterProvider( container as IDataProvider );
            DataManager.unregisterConsumer( container as IDataConsumer );
        }

        /**
         * Requests a value from the all data providers
         * @param propertyName The propertyname of the value to retrieve
         * @param param Optional parameter
         * @returns The value, or "undefined" if not found
         */
        public static getValue<T>( propertyName: string, param?: any ): T {
            let value: T;

            let cachedProvider = DataManager._cachedProviders[propertyName];
            if ( Utilities.exists( cachedProvider ) ) {
                value = cachedProvider.getValue<T>( propertyName, param );
            }

            if ( value === undefined ) {
                for ( let provider of DataManager._providers ) {
                    value = provider.getValue<T>( propertyName, param );
                    if ( value !== undefined ) {

                        // Cache the provider for quicker property retrieval in the future, if allowed
                        if ( provider.avoidProviderCaching !== true ) {
                            DataManager._cachedProviders[propertyName] = provider;
                        }
                        break;
                    }
                }
            }
            return value;
        }

        /**
         * Set a value in all consumer
         * @param propertyName The property name of the value to set
         * @param value The value to set
         * @param param Optional parameter
         * @returns TRUE if the value was actually set anywhere
         */
        public static setValue<T>( propertyName: string, value: T, param?: any ): boolean {
            let isSet: boolean = false;

            for ( let consumer of DataManager._consumers ) {
                if ( consumer.setValue<T>( propertyName, value, param ) ) {
                    isSet = true;
                }
            }

            return isSet;
        }
    }
}