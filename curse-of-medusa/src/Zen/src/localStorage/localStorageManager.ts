/// <reference path="../../interfaces/localStorage/ILocalStorage.ts" />
/// <reference path="defaultLocalStorage.ts" />
/// <reference path="localStorageDefinition.ts" />
/// <reference path="localStorageDataManager.ts" />
/// <reference path="../managers/dataManager.ts" />

module Zen {

    /**
     * Manages saving/reading to/from the browser's local storage.
     * The information is stored as a key-value pair.
     * Clearing the browser's cache deletes this information.
     */
    export class LocalStorageManager {
        private static readonly NOT_SUPPORTED_MESSAGE: string = "Local storage not supported.";
        private static _keyPrefix: string;
        private static _storageHandler: ILocalStorage;
        private static _registrations: Dictionary<LocalStorageDefinition> = {};

        /**
         * Creates a new level manager instance. Set to private to enforce singleton pattern.
         */
        private constructor() {
        }

        /**
         * Initialize local storage manager by using the default handler
         */
        public static initialize(): void {
            LocalStorageManager.registerHandler( new DefaultLocalStorage() );
            DataManager.registerContainer( new LocalStorageDataManager() );
        }

        /**
         * Register a data key to be used by localization manager
         * @param propertyName The property's name used by the DataManager
         * @param storageKey The property's key used by local storage
         * @param dataType The key's data type
         */
        public static registerPropertyDefinition( propertyName: string, storageKey: string, dataType: LocalStorageType, defaultValue?: any ): void {
            if ( storageKey === undefined ) {
                storageKey = propertyName;
            }

            LocalStorageManager._registrations[propertyName] = new LocalStorageDefinition( propertyName, storageKey, dataType, defaultValue );
        }

        /**
         * Get a data key's type
         * @param propertyName The property's name used by the DataManager
         * @returns The property's definition
         */
        public static getPropertyDefinition( propertyName: string ): LocalStorageDefinition {
            return LocalStorageManager._registrations[propertyName];
        }

        /**
         * Set what the local storage handler should be. Called by external systems (such as VClient) to use their own.
         * @param handler The handler to use for local storage
         */
        public static registerHandler( handler: ILocalStorage ): void {
            LocalStorageManager._storageHandler = handler;
        }

        /**
         * Sets the prefix to automatically prepend to any request from the local storage manager.
         * Used to maintain uniqueness between games, but the lower level need not be aware of such uniqueness.
         * @param prefix The key prefix to prepend to all local storage requests
         */
        public static setKeyPrefix( prefix: string ): void {
            if ( prefix !== undefined ) {
                if ( prefix.substr( -1 ) !== "." ) {
                    prefix += ".";
                }
                LocalStorageManager._keyPrefix = prefix;
            }
        }

        /**
         * Adds a keyed item to the local store.
         * @param key The unique identifier for this data item
         * @param item The actual value to save
         */
        public static addItem( key: string, item: string ): void {
            if ( LocalStorageManager._storageHandler ) {
                if ( LocalStorageManager._keyPrefix !== undefined ) {
                    key = LocalStorageManager._keyPrefix + key;
                }

                if ( !Utilities.exists( item ) ) {
                    LocalStorageManager._storageHandler.removeValue( key );
                } else {
                    LocalStorageManager._storageHandler.setValue( key, item );
                }
            } else {
                zenDiagnostics.warn( LocalStorageManager.NOT_SUPPORTED_MESSAGE );
            }
        }

        /**
         * Reads a keyed item from the local store.
         * @param key The unique identifier for the data item to retrieve.
         */
        public static getItem( key: string ): string {
            if ( LocalStorageManager._storageHandler ) {
                if ( LocalStorageManager._keyPrefix !== undefined ) {
                    key = LocalStorageManager._keyPrefix + key;
                }

                let value = LocalStorageManager._storageHandler.getValue( key );
                if ( !Utilities.exists( value ) ) {
                    value = undefined;
                }
                return value;
            } else {
                zenDiagnostics.warn( LocalStorageManager.NOT_SUPPORTED_MESSAGE );
                return undefined;
            }
        }

        /**
         * Deletes a keyed item from the local store.
         * @param key The unique identifier for the data item to delete.
         */
        public static removeItem( key: string ): void {
            if ( LocalStorageManager._storageHandler ) {
                if ( LocalStorageManager._keyPrefix !== undefined ) {
                    key = LocalStorageManager._keyPrefix + key;
                }

                LocalStorageManager._storageHandler.removeValue( key );
            } else {
                zenDiagnostics.warn( LocalStorageManager.NOT_SUPPORTED_MESSAGE );
            }
        }
    }

    LocalStorageManager.initialize();
}