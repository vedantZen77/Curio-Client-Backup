module Zen {

    /**
     * Interface for a data consumer
     */
    export interface IDataConsumer {

        /**
         * The name of the data consumer
         */
        readonly name: string;

        /**
         * Destroy the consumer
         */
        destroy(): void;

        /**
         * Set a value in the consumer
         * @param propertyName The property name of the value to set
         * @param value The value to set
         * @param param Optional parameter
         * @returns TRUE if the value was actually set
         */
        setValue<T>( propertyName: string, value: T, param?: any ): boolean;
    }
}