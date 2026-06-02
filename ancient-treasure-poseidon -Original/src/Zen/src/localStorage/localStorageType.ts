module Zen {

    /**
     * Enumerations of data types supported by the local storage data manager
     */
    export enum LocalStorageType {

        /**
         * String data type
         * @type {string}
         */
        STRING,

        /**
         * Numeric data type
         * @type {number}
         */
        NUMBER,

        /**
         * Boolean data type, stored in local storage as "0" or "1"
         * @type {boolean}
         */
        BOOLEAN,
    }
}