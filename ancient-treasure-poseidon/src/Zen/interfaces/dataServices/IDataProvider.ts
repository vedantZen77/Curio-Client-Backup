module Zen {

    /**
     * Interface for a data provider
     */
    export interface IDataProvider {

        /**
         * The name of the data provider
         */
        readonly name: string;

        /**
         * When `true` then never associate this provider with a property it successfully provides.
         */
        readonly avoidProviderCaching?: boolean;

        /**
         * Destroy the provider
         */
        destroy(): void;

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of value to retrieve
         * @param param Optional parameter
         * @returns The value
         */
        getValue<T>( propertyName: string, param?: any ): T;
    }
}