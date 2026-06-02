/// <reference path="TitanCommon.ts" />

module Zen.CasinoSystemAdapter {

    /**
     * Class used to imlement V Local Storage
     */
    export class TitanLocalStorage implements Zen.ILocalStorage {

        private _storageApi: any;

        /**
         * Create a new instance of the currency converter
         * @param client The parent V Client (for V integration)
         */
        public constructor( client: TitanClient ) {
            this._storageApi = client.gameApi.storage;
        }

        /**
         * Adds an item to the local storage.
         * @param key The key of the value to store
         * @param item The item to store
         */
        public setValue( key: string, item: string ): void {
            this._storageApi.setItem( key, item );
        }

        /**
         * Retrieves an item from Local Storage.
         * @param key the key of the value to retrieve
         * @return a string of the item requested, or null if V is not available.
         */
        public getValue( key: string ): string {
            return this._storageApi.getItem( key );
        }

        /**
         * Removes item from local storage by setting value to undefined.
         * @param key the key of the value to remove
         */
        public removeValue( key: string ): void {
            this._storageApi.removeItem( key );
        }
    }
}