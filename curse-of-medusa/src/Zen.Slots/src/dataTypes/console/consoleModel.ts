module Zen.Console {

    /**
     * The console model, which is a data container that provides a means of storing and retrieving
     * values related to the console.
     */
    export class ConsoleModel implements IDataContainer, IDestroyable {

        private _activePanel: string = "none";
        private _currentMode: string = "none";
        private _isShowingMenu: boolean = false;
        private _payTableOpen: boolean = false;
        private _spinActivationMethod: any;
        private _spaceToSpinAvailable: boolean;

        /**
         * The name of the data provider
         */
        public readonly name: string = "ConsoleModel";

        /**
         * Destroys this instance.
         */
        public destroy(): void {

        }

        /**
         * Requests a value from the data provider.
         * @param propertyName The property name of value to retrieve
         * @returns The value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case ConsoleOptions.PAYTABLE_OPEN:
                    value = this._payTableOpen;
                    break;
                case ConsoleOptions.ACTIVE_PANEL:
                    value = this._activePanel;
                    break;
                case ConsoleOptions.CURRENT_MODE:
                    value = this._currentMode;
                    break;
                case ConsoleOptions.IS_SHOWING_MENU:
                    value = this._isShowingMenu;
                    break;
                case ConsoleOptions.SPIN_ACTIVATION_METHOD:
                    value = this._spinActivationMethod;
                    break;
                case ConsoleOptions.SPACE_TO_SPIN_AVAILABLE:
                    value = this._spaceToSpinAvailable;
                    break;
                case ConsoleOptions.CURRENT_ORIENTATION:
                    if ( DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE ) {
                        value = Zen.DeviceCapabilities.getDeviceInformation().orientation;
                    } else {
                        value = Zen.DeviceCapabilities.basicDeviceType; // "desktop" or "unknown"
                    }
                    break;

            }

            return value as T;
        }

        /**
         * Set a value in the consumer.
         * @param propertyName The property name of the value to set
         * @param value The value to set
         * @returns TRUE if the value was actually set
         */
        public setValue<T>( propertyName: string, value: T, param?: any ): boolean {

            switch ( propertyName ) {
                case ConsoleOptions.CURRENT_ORIENTATION:
                    throw new Error( "ConsoleModel.setValue: Attempting to set read-only value : " + propertyName );

                case ConsoleOptions.PAYTABLE_OPEN:
                    this._payTableOpen = Boolean( value );
                    return true;
                case ConsoleOptions.ACTIVE_PANEL:
                    this._activePanel = String( value );
                    return true;
                case ConsoleOptions.CURRENT_MODE:
                    this._currentMode = String( value );
                    return true;
                case ConsoleOptions.IS_SHOWING_MENU:
                    this._isShowingMenu = Boolean( value );
                    return true;
                case ConsoleOptions.SPIN_ACTIVATION_METHOD:
                    this._spinActivationMethod = value;
                    break;
                case ConsoleOptions.SPACE_TO_SPIN_AVAILABLE:
                    this._spaceToSpinAvailable = Boolean( value );
                    break;
            }

            return false;
        }
    }
}

Zen.DataManager.registerContainer( new Zen.Console.ConsoleModel() );