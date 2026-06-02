/// <reference path="../TitanDataModel.ts" />
/// <reference path="../../interfaces/ITitanDataProvider.ts" />

// TODO: This should go away in favor of a direct Titan API call
declare var titanConfig: any;

module Zen.CasinoSystemAdapter {
    /**
     * Data Manager container for settings provided by Titan plugins, such as the "TE" plugin.
     */
    export class TitanPluginProvider extends BaseSubscribable implements ITitanDataProvider {

        private _model: TitanDataModel;
        private _teApi: any;
        private _playerProtection: any;
        private _isRespinsEnabled: boolean;

        private _teRuleSet: any;
        private _playerProtectionRuleSet: any;

        /**
         * The name of this container.
         */
        public readonly name: string = "TitanPluginProvider";

        /**
         * The class constructor
         */
        public constructor( model: TitanDataModel ) {
            super();
            this._model = model;
        }

        /**
         * Releases resources held by this object and unsubscribes from all subscriptions.
         */
        public destroy(): void {
            this._model = undefined;
            this._teApi = undefined;
            this._playerProtection = undefined;

            this._teRuleSet = undefined;
            this._playerProtectionRuleSet = undefined;

            super.destroy();
        }

        /**
         * Called when the Titan Client adapter is registered
         */
        public register(): void {

            // NOTE: This requires at least Titan v2.20.1
            if ( this._model.checkVersion( 2.20 ) ) {
                // Safeguard in case plugin is not installed
                this._teApi = this._model.gameApi.extensions?.teApi?.settings;

                this._playerProtection = this.getTEApiValue<any>( undefined, "playerProtection" );
            }

            this._isRespinsEnabled = (
                DataManager.getValue<boolean>( Zen.Slots.RegulatoryData.PURCHASE_OPTION + ":" + Zen.Slots.PurchaseOptions.RESPIN ) ??
                false
            );

            if ( AssetManager.isAssetLoaded( Zen.CoreAsset.RULE_SET ) ) {
                this.onRuleSetLoaded( undefined );
            } else {
                this.subscribe( Zen.RuleSetMessage.LOADED, this.onRuleSetLoaded.bind( this ) );
            }
        }

        /**
         * Gets a data value from the container
         * @param propertyName The property name
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case Zen.Slots.RegulatoryData.HOT_MODE_ENABLED:
                    value = this.getTEApiValue<boolean>( undefined, "hotModeEnabled", true );
                    break;

                case Zen.Slots.RegulatoryData.BET_FIXED_RESPINS_ENABLED:
                    // Off by default since service likely doesn't support it yet
                    value = ( this._isRespinsEnabled && this.getTEApiValue<boolean>( undefined, "betFixedRespinsEnabled", false ) );
                    break;
                case Zen.Slots.RegulatoryData.HYPERSPINS_SUGGESTIONS_ENABLED:
                    value = ( this._isRespinsEnabled && this.getTEApiValue<boolean>( undefined, "hyperspinsSuggestionsEnabled", true ) );
                    break;
                case Zen.Slots.RegulatoryData.HYPERSPINS_BET_CHANGE_ENABLED:
                    value = ( this._isRespinsEnabled && this.getTEApiValue<boolean>( 2.21, "hyperspinsBetChangeEnabled", true ) );
                    break;
                case Zen.Slots.RegulatoryData.HYPERSPINS_ENABLED_AFTER_FEATURE:
                    value = ( this._isRespinsEnabled && this.getTEApiValue<boolean>( 2.21, "hyperspinsEnabledAfterFeature", true ) );
                    break;

                case Zen.Slots.RegulatoryData.PLAYER_PROTECTION_ENABLED:
                    value = this.getPlayerProtectionValue<boolean>( 2.20, "enabled", false );
                    break;
                case Zen.Slots.RegulatoryData.PLAYER_PROTECTION_ALLOW_DONT_SHOW_AGAIN:
                    value = this.getPlayerProtectionValue<boolean>( 2.20, "allowDontShowAgain", true );
                    break;
                case Zen.Slots.RegulatoryData.PLAYER_PROTECTION_BET_MULTIPLIER:
                    value = this.getPlayerProtectionValue<number>( 2.20, "betMultiplier", 100 );
                    break;
                case Zen.Slots.RegulatoryData.PLAYER_PROTECTION_YES_ACTS_AS_DONT_SHOW_AGAIN:
                    value = this.getPlayerProtectionValue<boolean>( 2.20, "yesActsAsDontShowAgain", true );
                    break;
            }

            return ( value as T );
        }

        /**
         * Call a configuration method within the "teApi" container, safeguarding for cases when the method
         * might not actually exist. This ensures it doesn't crash horribly on older versions of Titan.
         * 
         * Allows for a rule set override
         * 
         * @param apiVersion Minimum version of the Titan API
         * @param method Method to attempt to call
         * @param defaultValue Default value
         * @returns 
         */
        private getTEApiValue<T>( apiVersion: number, method: string, defaultValue?: T ): T {
            if ( this._teRuleSet && ( this._teRuleSet[method] !== undefined ) ) {
                return ( this._teRuleSet[method] as T );
            }

            if ( this._model.checkVersion( apiVersion ) && this._teApi ) {
                if ( this._teApi[method] ) {
                    return ( this._teApi[method]() as T );
                } else {
                    zenDiagnostics.warn( "TitanPluginProvider.getTEAPIValue: method not supported : " + method );
                }
            }

            return defaultValue;
        }

        /**
         * Call a configuration method within the player protection container, safeguarding for cases when the property
         * might not actually exist. This ensures it doesn't crash horribly on older versions of Titan.
         * 
         * Allows for a rule set override
         * 
         * @param apiVersion Minimum version of the Titan API
         * @param key Key to attempt to retrieve
         * @param defaultValue Default value
         * @returns 
         */
        private getPlayerProtectionValue<T>( apiVersion: number, key: string, defaultValue?: T ): T {
            if ( this._playerProtectionRuleSet && Utilities.exists( this._playerProtectionRuleSet[key] ) ) {
                return ( this._playerProtectionRuleSet[key] as T );
            }

            if ( this._model.checkVersion( apiVersion ) && this._playerProtection ) {
                if ( Utilities.exists( this._playerProtection[key] ) ) {
                    return ( this._playerProtection[key] as T );
                } else {
                    zenDiagnostics.warn( "TitanPluginProvider.getPlayerProtectionValue: method not supported : " + key );
                }
            }

            return defaultValue;
        }

        private onRuleSetLoaded( msg: Zen.IMessage ): boolean {
            const ruleSet = Zen.AssetManager.getAssetData( Zen.CoreAsset.RULE_SET );
            if ( ruleSet !== undefined ) {
                this._teRuleSet = ruleSet.teSettings;
                this._playerProtectionRuleSet = this._teRuleSet?.playerProtection;
            }
            return true;
        }
    }
}
