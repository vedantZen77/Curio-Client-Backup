/// <reference path="../enums/ruleSetData.ts" />
/// <reference path="../enums/ruleSetMessages.ts" />
/// <reference path="../core/baseSubscribable.ts" />
/// <reference path="../managers/assetManager/assetManager.ts" />

module Zen {

    /**
     * A data provider for the rule set data
     */
    export class RuleSetDataProvider extends BaseSubscribable implements IDataProvider {

        private _ruleSetData: any;

        /**
         * The name of the data provider
         */
        public readonly name: string = "RuleSetDataProvider";

        public constructor() {
            super();

            if ( AssetManager.isAssetLoaded( CoreAsset.RULE_SET ) ) {
                this.onRuleSetLoaded( undefined );
            } else {
                this.subscribe( AssetManager.Messages.AssetLoaded + ":" + CoreAsset.RULE_SET, this.onRuleSetLoaded.bind( this ) );
            }
        }

        /**
         * Destroy the provider
         */
        public destroy(): void {
            this._ruleSetData = undefined;
            DataManager.unregisterProvider( this );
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

            switch ( propertyName ) {
                case RuleSetData.VALUE: {
                    if ( this._ruleSetData === undefined ) {
                        this.onRuleSetLoaded( undefined );
                    }
                    if ( this._ruleSetData !== undefined ) {
                        value = ObjectUtilities.getDeep( this._ruleSetData, param );
                    }
                    break;
                }
            }

            return ( value as T );
        }

        private onRuleSetLoaded( msg: IMessage ): boolean {
            if ( this._ruleSetData === undefined ) {
                this._ruleSetData = AssetManager.getAssetData( CoreAsset.RULE_SET );
                if ( this._ruleSetData !== undefined ) {
                    CurrencyManager.setCurrencyList( this._ruleSetData.supportedCurrencies );
                    CurrencyManager.setExclusionList( this._ruleSetData.excludedCurrencies );

                    Message.post( RuleSetMessage.LOADED );
                }
            }
            return true;
        }
    }

    DataManager.registerProvider( new RuleSetDataProvider() );
}