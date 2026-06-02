/// <reference path="../../config/ASFConfiguration.ts" />

module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for ReelBet respins
     */
    export class ASFRespinProvider implements IDataProvider {

        private _config: ASFConfiguration;

        /**
         * The name of the data provider
         */
        public readonly name: string = "ASFRespinProvider";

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
                switch ( propertyName ) {
                    case Zen.Slots.SlotData.RESPIN_COSTS:
                        value = this.getRespinCosts();
                        break;
                    case Zen.Slots.SlotData.LAST_RESPIN_ID:
                        value = this.getLastRespinId();
                        break;
                }
            }

            return ( value as T );
        }

        private getRespinCosts(): Zen.Slots.IRespinCost[] {
            let respinInfo = ASFClient.getContainer<ASFRespinInformation>( ASFCollection.RESPIN_INFO );
            if ( respinInfo !== undefined ) {
                return respinInfo.respinCosts;
            }
            return undefined;
        }

        private getLastRespinId(): string {
            let respinInfo = ASFClient.getContainer<ASFRespinInformation>( ASFCollection.RESPIN_INFO );
            if ( respinInfo !== undefined ) {
                return respinInfo.lastRespinId;
            }
            return undefined;
        }
    }
}