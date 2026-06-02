module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for ReelBet respins
     */
    export class AnvilRespinProvider implements IDataProvider {

        private _config: ASFConfiguration;

        /**
         * The name of the data provider
         */
        public readonly name: string = "AnvilRespinProvider";

        /**
         * Create new instance of ASFTranslator
         */
        public constructor( config: ASFConfiguration ) {

            this._config = config;
        }

        /**
         * Unregisters and destroys the provider
         */
        public destroy(): void {
            DataManager.unregisterProvider( this );
            this._config = undefined;
        }

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of value to retrieve
         * @returns The value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            if ( this._config.areRespinsEnabled ) {
                let respinInfo = ASFClient.getContainer<AnvilRespinInformation>( ASFCollection.RESPIN_INFO );

                if ( respinInfo !== undefined ) {
                    switch ( propertyName ) {
                        case Zen.Slots.SlotData.RESPIN_COSTS:
                            value = respinInfo.respinCosts;
                            break;

                        case AnvilData.IS_LOCKING_ALLOWED:
                            value = Boolean( respinInfo.reelLockingAllowed );
                            break;

                        case AnvilData.PREVIOUS_LOCK_ID:
                            value = respinInfo.reelsLockedId;
                            break;
                    }
                }
            } else {
                switch ( propertyName ) {
                    case AnvilData.IS_LOCKING_ALLOWED:
                        value = false;
                        break;
                }
            }

            return ( value as T );
        }
    }
}