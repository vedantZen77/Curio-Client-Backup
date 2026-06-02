module Zen {

    /**
     * Interface for interacting with the local storage
     */
    export interface ILocalStorage {

        /**
         * Sets a value in local storage
         * @param key The key to set
         * @param value the value to set
         */
        setValue( key: string, item: string ): void;

        /**
         * Gets a value in local storage
         * @param key The key to get
         * @returns the value from local storage
         */
        getValue( key: string ): string;

        /**
         * Removes a value from local storage
         * @param key The key to remove
         */
        removeValue( key: string ): void;
    }
}