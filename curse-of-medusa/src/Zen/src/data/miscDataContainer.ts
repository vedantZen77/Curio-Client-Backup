/// <reference path="../enums/messages/data.ts" />

module Zen {

    /**
     * A data container for miscellaneous data
     */
    export class MiscDataContainer extends BaseSubscribable implements IDataContainer {

        private readonly _configDataPrefix = "Config.";
        private readonly _configDataToken = ".Data.";
        private _configData: Dictionary<any> = {};

        /**
         * Counter for returning unique numbers for use in unique identifiers.
         */
        private _uniqueNumber: number = 0;

        /**
         * The name of the data container
         */
        public readonly name: string = "MiscDataContainer";

        public constructor() {
            super();
            this.subscribe( Zen.Messages.Data.Operations.DO_SET_VALUE,
                ( message ) => DataManager.setValue( message.parcel.dataKey, message.parcel.value, message.parcel.dataParam ) );
        }

        /**
         * Destroy the provider
         */
        public destroy(): void {
            DataManager.unregisterContainer( this );
            super.destroy();
        }

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of value to retrieve
         * @param param Optional parameter
         * @returns The value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            if ( this.isConfigDataKey( propertyName ) ) {

                value = this._configData[propertyName];

            } else {
                switch ( propertyName ) {
                    case Zen.Data.Math.RANDOM_ZERO_TO_ONE:
                        value = NumberUtilities.getRandomNumber( 0.0, 1.0 );
                        break;
                    case Zen.Data.Engine.UNIQUE_NUMBER:
                        value = this._uniqueNumber;
                        this._uniqueNumber++;
                        break;
                    case Zen.Data.Diagnostics.IS_ZEN_DEBUG:
                        value = Zen.StringUtilities.getURLParameter( "zenDebug" ) === "true";
                        break;
                    case Zen.Data.Engine.TIME_SCALE:
                        value = Engine.timeScale;
                        break;
                }
            }

            return ( value as T );
        }

        /**
         * Sets a value using the provided property name and parameter.
         * @param propertyName The name of the property to be set.
         * @param value The value to set.
         * @param param The parameter to be used when setting.
         */
        public setValue<T>( propertyName: any, value: T, param?: any ): boolean {

            if ( this.isConfigDataKey( propertyName ) ) {

                this._configData[propertyName] = value;
                return true;

            } else {
                switch ( propertyName ) {
                    case Zen.Data.Engine.TIME_SCALE:
                        this.setTimeScale( value as any as number, param );
                        return true;

                    case Zen.Data.Math.RANDOM_ZERO_TO_ONE:
                    case Zen.Data.Diagnostics.IS_ZEN_DEBUG:
                        throw new Error( "Attempting to set '" + propertyName + "', which is read-only!" );
                }
            }

            return false;
        }

        private isConfigDataKey( propertyName: string ): boolean {
            return StringUtilities.startsWith( propertyName, this._configDataPrefix ) &&
                StringUtilities.includes( propertyName, this._configDataToken );
        }

        private setTimeScale( value: number, param?: any ): void {
            if ( param === "multiply" ) {
                Engine.timeScale *= value;
            } else {
                Engine.timeScale = value;
            }
        }
    }

    DataManager.registerContainer( new MiscDataContainer() );
}