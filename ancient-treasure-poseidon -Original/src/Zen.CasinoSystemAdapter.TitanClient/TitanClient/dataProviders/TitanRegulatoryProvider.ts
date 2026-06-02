/// <reference path="../TitanConfiguration.ts" />
/// <reference path="../TitanDataModel.ts" />
/// <reference path="../../interfaces/ITitanDataProvider.ts" />
/// <reference path="../../interfaces/IProgressiveSeedValue.ts" />

module Zen.CasinoSystemAdapter {
    /**
     * Data Manager provider for regulatory settings, provided through specific calls to the Titan core API.
     */
    export class TitanRegulatoryProvider extends BaseSubscribable implements ITitanDataProvider {

        private _model: TitanDataModel;

        /**
         * The name of this container.
         */
        public readonly name: string = "TitanRegulatoryProvider";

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
            super.destroy();
        }

        /**
         * Called when the Titan Client adapter is registered
         */
        public register(): void {
        }

        /**
         * Gets a data value from the container
         * @param propertyName The property name
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case Zen.Slots.RegulatoryData.CUSTOM_REGULATORY_SETTING:
                    // For now we're not sure if this will be an accessor or a function call with a return type.
                    // Will have to wait to see how it's actually implemented in the Titan extension.
                    value = ObjectUtilities.getDeep( this._model.gameApi.extensions?.teApi?.settings, param );
                    if ( value && ( typeof value === "function" ) ) {
                        value = value();
                    }
                    break;

                case Zen.Slots.RegulatoryData.PURCHASE_OPTION:
                    value = this.getPurchaseOption( param );
                    break;

                // Helpers
                case ( Zen.Slots.RegulatoryData.PURCHASE_OPTION + ":" + Zen.Slots.PurchaseOptions.BUY ):
                    value = this.getPurchaseOption( Zen.Slots.PurchaseOptions.BUY );
                    break;
                case ( Zen.Slots.RegulatoryData.PURCHASE_OPTION + ":" + Zen.Slots.PurchaseOptions.BOOST ):
                    value = this.getPurchaseOption( Zen.Slots.PurchaseOptions.BOOST );
                    break;
                case ( Zen.Slots.RegulatoryData.PURCHASE_OPTION + ":" + Zen.Slots.PurchaseOptions.RESPIN ):
                    value = this.getPurchaseOption( Zen.Slots.PurchaseOptions.RESPIN );
                    break;
                case ( Zen.Slots.RegulatoryData.PURCHASE_OPTION + ":" + Zen.Slots.PurchaseOptions.GAMBLE ):
                    value = this.getPurchaseOption( Zen.Slots.PurchaseOptions.GAMBLE );
                    break;

                case Zen.Slots.RegulatoryData.ALLOW_JACKPOT_REFERENCE:
                    value = this.getReferenceJackpotState();
                    break;

                case Zen.Slots.RegulatoryData.HAS_TRANSITION_CONTINUE:
                    value = this.getTransitionNotificationState();
                    break;

                case Zen.Slots.RegulatoryData.INTERACTION_BOUNDARY_REQUIRED:
                    value = this.getInteractionBoundaryRequiredState();
                    break;

                case Zen.Slots.RegulatoryData.ARE_WINS_RESTRICTED:
                    value = this.getWinRestrictedState();
                    break;

                // Titan 3.3.0 settings
                case Zen.Slots.RegulatoryData.SHOW_PROGRESSIVE_SEED_VALUES:
                    value = this.getShouldDisplayProgressiveSeedValue();
                    break;

                case Zen.Slots.RegulatoryData.PROGRESSIVE_SEED_VALUES:
                    value = this.getProgressiveSeedValues( param );
                    break;

                case Zen.Slots.RegulatoryData.REGIONAL_VOICE_OVER_REQUIRED:
                    if ( Zen.Utilities.exists( this._model.gameApi.gameFeatures.getRegionalLanguageRestrictions ) ) {
                        value = Boolean( this._model.gameApi.gameFeatures.getRegionalLanguageRestrictions()?.regionalVoiceOverRequired ?? false );
                    }
                    else {
                        value = false;
                    }
                    break;
                case Zen.Slots.RegulatoryData.REGIONAL_VOICE_OVER_LANGUAGE:
                    if ( Zen.Utilities.exists( this._model.gameApi.gameFeatures.getRegionalLanguageRestrictions ) ) {
                        value = String( this._model.gameApi.gameFeatures.getRegionalLanguageRestrictions()?.regionalLanguage ?? "en" ).toLowerCase();
                    }
                    else {
                        value = "en";
                    }
                    break;

                case Zen.Slots.RegulatoryData.HIDE_FREE_GAMES_DISCARD_ICON:
                    if ( Zen.Utilities.exists( this._model.gameApi.gameFeatures?.showFreeGamesDiscardIcon ) ) {
                        value = !this._model.gameApi.gameFeatures.showFreeGamesDiscardIcon();
                    }
                    else {
                        value = false;
                    }
                    break;

                case Zen.Slots.RegulatoryData.HIDE_FREE_GAMES_EXPIRATION:
                    if ( Zen.Utilities.exists( this._model.gameApi.gameFeatures?.showFreeGamesDateExpiryIcon ) ) {
                        value = !this._model.gameApi.gameFeatures.showFreeGamesDateExpiryIcon();
                    }
                    else {
                        value = false;
                    }
                    break;

                case Zen.Slots.RegulatoryData.IS_COLLECTION_AGGREGATION_ALLOWED:
                    value = this._model.gameApi.gameFeatures.isCollectionAggregationAllowed();
                    break;
            }

            return ( value as T );
        }

        /**
         * Retrieve the state of a given purchase option.
         * 
         * Use
         *      Zen.DataManager.getValue<boolean>("TitanClient.PurchseOption", "boost");
         * ...or...
         *      Zen.DataManager.getValue<boolean>("TitanClient.PurchseOption:boost");
         * @param key Type of purchase option. See PurchaseOptions enumeration for valid choices
         */
        private getPurchaseOption( key: string ): boolean {
            if ( !Utilities.exists( key ) ) {
                return false;
            }

            return Boolean( this._model.gameApi.gameFeatures.isPurchaseFeatureEnabled( key ) );
        }

        /**
         * Returns TRUE if the word "jackpot" is permitted or not.
         */
        private getReferenceJackpotState(): boolean {
            /* DEBUG_START */
            let ruleSetData = Zen.AssetManager.getAssetData( Zen.CoreAsset.RULE_SET );
            if ( Zen.Utilities.exists( ruleSetData?.referenceJackpotForced ) ) {
                return Boolean( ruleSetData.referenceJackpotForced );
            }
            /* DEBUG_END */

            return Boolean( this._model.gameApi.gameFeatures.isJackpotReferenceAllowed() );
        }

        /**
         * Returns TRUE if the transition back to base game should have a "continue" button or not.
         */
        private getTransitionNotificationState(): boolean {
            /* DEBUG_START */
            let ruleSetData = Zen.AssetManager.getAssetData( Zen.CoreAsset.RULE_SET );
            if ( Zen.Utilities.exists( ruleSetData?.bonusTransitionNotificationForced ) ) {
                return Boolean( ruleSetData.bonusTransitionNotificationForced );
            }
            /* DEBUG_END */

            return Boolean( this._model.gameApi.gameFeatures.isBonusTransitionNotificationEnabled() );
        }

        /**
         * Returns TRUE if wins <= bet are "restricted" (reduced visual effects)
         */
        private getWinRestrictedState(): boolean {
            /* DEBUG_START */
            let ruleSetData = Zen.AssetManager.getAssetData( Zen.CoreAsset.RULE_SET );
            if ( Zen.Utilities.exists( ruleSetData?.winBelowStakeRestrictedForced ) ) {
                return Boolean( ruleSetData.winBelowStakeRestrictedForced );
            }
            /* DEBUG_END */

            return Boolean( this._model.gameApi.gameFeatures.winBelowStakeRestricted() );
        }

        /**
         * Returns TRUE if all user interaction elements must be clearly defined.
         * For example, if TRUE, clicking on the reels should *NOT* initiate a spin.
         */
        private getInteractionBoundaryRequiredState(): boolean {
            /* DEBUG_START */
            let ruleSetData = Zen.AssetManager.getAssetData( Zen.CoreAsset.RULE_SET );
            if ( Zen.Utilities.exists( ruleSetData?.interactionBoundaryRequiredForced ) ) {
                return Boolean( ruleSetData.interactionBoundaryRequiredForced );
            }
            /* DEBUG_END */

            return Boolean( this._model.gameApi.gameFeatures.isInteractionBoundaryRequired() );
        }

        /**
         * Returns TRUE if game should display the progressive seed amounts
         * Requires Titan 3.3.0
         */
        private getShouldDisplayProgressiveSeedValue(): boolean {
            /* DEBUG_START */
            let ruleSetData = Zen.AssetManager.getAssetData( Zen.CoreAsset.RULE_SET );
            if ( Zen.Utilities.exists( ruleSetData?.shouldDisplayProgressiveSeedValueForced ) ) {
                return Boolean( ruleSetData.shouldDisplayProgressiveSeedValueForced );
            }
            /* DEBUG_END */

            try {
                return Boolean( this._model.gameApi.gameFeatures.shouldDisplayProgressiveSeedValue() );
            }
            catch ( ex ) {
                zenDiagnostics.warn( "TitanClient.getShouldDisplayProgressiveSeedValue - Requires Titan 3.3.x", ex );
                return false;
            }
        }

        /**
         * Returns the progressive seed amounts
         * Requires Titan 3.3.0
         */
        private getProgressiveSeedValues( param: any ): any {
            try {
                const values: IProgressiveSeedValue[] = this._model.gameApi.gameFeatures.getProgressiveSeedValues();
                if ( Utilities.exists( values ) && Utilities.exists( param ) ) {
                    for ( let set of values ) {
                        if ( String( set.progressiveId ) === String( param ) ) {
                            return set.seedValue;
                        }
                    }
                    return undefined;
                }
                return values;
            }
            catch ( ex ) {
                zenDiagnostics.warn( "TitanClient.getProgressiveSeedValues - Requires Titan 3.3.x", ex );
                return undefined;
            }
        }
    }
}