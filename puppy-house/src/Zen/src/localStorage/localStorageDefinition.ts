/// <reference path="localStorageType.ts" />

module Zen {

    /**
     * Container for a local storage type definition
     */
    export class LocalStorageDefinition {

        /**
         * The proprety name used by the DataManager
         */
        public propertyName: string;

        /**
         * The short storage key used by local storage
         */
        public storageKey: string;

        /**
         * The property's data type
         */
        public dataType: LocalStorageType;

        /**
         * The default value for this definition
         */
        public defaultValue: any;

        /**
         * Constructor
         */
        public constructor( propertyName: string, storageKey: string, dataType: LocalStorageType, defaultValue?: any ) {
            this.propertyName = propertyName;
            this.storageKey = storageKey;
            this.dataType = dataType;
            this.defaultValue = defaultValue;
        }
    }
}