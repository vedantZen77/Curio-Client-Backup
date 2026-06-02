﻿/// <reference path="../../dataTypes/telemetry/IAnalyticsGroup.ts" />
/// <reference path="analyticsHandler.ts" />

module Zen {

    /**
     * Analytics manager
     */
    export class AnalyticsManager {

        /**
         * The key for the App Insights API
         */
        public static readonly APP_INSIGHTS: string = "appInsights";

        private static readonly CONFIG_FILE: string = "analyticsConfig.json";

        private static readonly AUTOMATION_PARAM: string = "telemetry";

        private static _handlers: AnalyticsHandler[] = [];

        /**
         * Initialize the singleton
         */
        public static initialize(): void {
            if ( AssetManager.isAssetLoaded( CoreAsset.RULE_SET ) ) {
                AnalyticsManager.onRuleSetLoaded( undefined );
            } else {
                MessagePublisher.subscribe( Zen.AssetManager.Messages.AssetLoaded + ":" + CoreAsset.RULE_SET, AnalyticsManager.onRuleSetLoaded );
            }
        }

        /**
         * Releases resources held by this object.
         */
        public static destroy(): void {
            if ( this._handlers !== undefined ) {
                for ( let handler of this._handlers ) {
                    handler.destroy();
                }
                this._handlers = undefined;
            }
        }

        private static onRuleSetLoaded( msg: Zen.IMessage ): boolean {
            let isAvailable: boolean = false;

            if ( Zen.DataManager.getValue( RuleSetData.VALUE, "disableAnalytics" ) === true ) {
                zenDiagnostics.warn( "Analytics disabled through the rule set." );
            } else if ( StringUtilities.getURLParameter( AnalyticsManager.AUTOMATION_PARAM ) === "false" ) {
                zenDiagnostics.warn( "Analytics disabled through URL parameter 'telemetry'." );
            } else if ( ( window as any )[AnalyticsManager.APP_INSIGHTS] === undefined ) {
                zenDiagnostics.warn( "Analytics disabled because appInsights doesn't exist." );
            } else {
                isAvailable = true;
            }

            if ( isAvailable ) {
                if ( AssetManager.isAssetLoaded( AnalyticsManager.CONFIG_FILE ) ) {
                    AnalyticsManager.onConfigLoaded( undefined );
                } else {
                    MessagePublisher.subscribe( Zen.AssetManager.Messages.AssetLoaded + ":" + AnalyticsManager.CONFIG_FILE, AnalyticsManager.onConfigLoaded );
                }
            }

            return true;
        }

        private static onConfigLoaded( msg: Zen.IMessage ): boolean {
            let assetData: any[] = AssetManager.getAssetData( AnalyticsManager.CONFIG_FILE );
            if ( assetData ) {
                for ( let configJson of assetData ) {
                    let handler = new AnalyticsHandler( configJson as IAnalyticsGroup );
                    handler.initialize();

                    AnalyticsManager._handlers.push( handler );
                }
                return true;
            }

            return false;
        }
    }

    AnalyticsManager.initialize();
}