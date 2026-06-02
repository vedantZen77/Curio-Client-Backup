module Zen {

    /**
     * DataManager wrapper for local storage data
     */
    export class LocalStorageDataManager implements IDataContainer {

        /**
         * The name of the data consumer
         */
        public readonly name: string = "LocalStorageDataManager";

        /**
         * Unregisters and destroys the container
         */
        public destroy(): void {
            DataManager.unregisterContainer( this );
        }

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of value to retrieve
         * @param param Optional parameter (not used by this method)
         * @returns The value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            let definition = LocalStorageManager.getPropertyDefinition( propertyName );
            if ( definition !== undefined ) {
                let localValue = LocalStorageManager.getItem( definition.storageKey );
                if ( !Utilities.exists( localValue ) ) {
                    value = definition.defaultValue;
                    if ( definition.defaultValue !== undefined ) {
                        LocalStorageManager.addItem( definition.storageKey, definition.defaultValue );
                    }
                } else {
                    switch ( definition.dataType ) {
                        case LocalStorageType.STRING:
                            value = String( localValue );
                            break;
                        case LocalStorageType.NUMBER:
                            value = Number( localValue );
                            break;
                        case LocalStorageType.BOOLEAN:
                            value = ( Number( localValue ) !== 0 );
                            break;
                    }
                }
            }

            return ( value as T );
        }

        /**
         * Set a value in the consumer
         * @param propertyName The property name of the value to set
         * @param value The value to set
         * @returns TRUE if the value was actually set
         */
        public setValue<T>( propertyName: string, value: T ): boolean {
            let definition = LocalStorageManager.getPropertyDefinition( propertyName );
            if ( definition !== undefined ) {
                switch ( definition.dataType ) {
                    case LocalStorageType.STRING:
                        LocalStorageManager.addItem( definition.storageKey, String( value ) );
                        return true;
                    case LocalStorageType.NUMBER:
                        LocalStorageManager.addItem( definition.storageKey, String( Number( value ) ) );
                        return true;
                    case LocalStorageType.BOOLEAN:
                        LocalStorageManager.addItem( definition.storageKey, ( Boolean( value ) ? "1" : "0" ) );
                        return true;
                }
            }

            return false;
        }
    }
}