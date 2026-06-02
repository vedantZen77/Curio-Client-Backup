/// <reference path="../messages/financial/financialMessage.ts" />

module Zen.Slots {

    /**
     * Manager singleton that maintains the player's balance.
     * 
     * NOTE: This class is actually not exposed directly; it is only connected to the outside
     * world through messaging or the data manager. No other class should ever attempt to 
     * access it directly.
     */
    class BalanceManager extends BaseSubscribable implements IDataContainer {

        private _currentBalance: number = 0;
        private _packetBalance: number;

        /**
         * The name of the data container
         */
        public readonly name: string = "BalanceManager";

        /**
         * Creates a new balance manager.
         */
        public constructor() {
            super();

            this.subscribe( Zen.Slots.FinancialMessage.ADJUST_BALANCE, this.onAdjustBalance.bind( this ) );
        }

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of value to retrieve
         * @returns The value
         */
        public getValue<T>( propertyName: string, data?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case FinancialData.BALANCE:
                    value = this._currentBalance;
                    break;
                case FinancialData.BALANCE_PACKET:
                    value = this._packetBalance;
                    break;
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
            switch ( propertyName ) {
                case FinancialData.BALANCE:
                    const verifiedNumber: number = Number( value );
                    if ( isNaN( verifiedNumber ) ) {
                        throw new Error( `Tried to set invalid balance: ${value}` );
                    }
                    this._currentBalance = verifiedNumber;
                    return true;
                case FinancialData.BALANCE_PACKET:
                    this._packetBalance = ( ( value !== undefined ) ? Number( value ) : undefined );
                    break;
            }
            return false;
        }

        private onAdjustBalance( message: IMessage ): boolean {
            this._currentBalance += Number( message.parcel );
            return true;
        }
    }

    DataManager.registerContainer( new BalanceManager() );
}