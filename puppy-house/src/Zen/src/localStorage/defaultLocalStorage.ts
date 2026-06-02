/// <reference path="../../interfaces/localStorage/ILocalStorage.ts" />

module Zen {
    /**
     * Default implementation of local storage.
     */
    export class DefaultLocalStorage implements ILocalStorage {

        private _isSupported: boolean = false;

        /**
         * Creates a new DefaultLocalStorage entity
         */
        public constructor() {
            // Needs to be in try/catch for cases where cookies are disabled.
            // The transpiler generates Javascript that would actually cause an exception.
            try {
                this._isSupported = typeof window["localStorage"] !== "undefined" && window["localStorage"] !== null;
            } catch {
                this._isSupported = false;
            }
        }

        /**
         * Sets a value in local storage
         * @param key The key to set
         * @param item The value to set
         */
        public setValue( key: string, item: string ): void {
            if ( this._isSupported ) {
                localStorage.setItem( key, item );
            }
        }

        /**
         * Gets a value from local storage
         * @param key The key to get
         */
        public getValue( key: string ): string {
            if ( this._isSupported ) {
                return localStorage.getItem( key );
            }

            return undefined;
        }

        /**
         * Removes a value from local storage
         * @param key The key to remove
         */
        public removeValue( key: string ): void {
            if ( this._isSupported ) {
                localStorage.removeItem( key );
            }
        }
    }

}