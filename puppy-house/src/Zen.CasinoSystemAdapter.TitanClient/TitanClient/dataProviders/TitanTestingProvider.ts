/// <reference path="../TitanConfiguration.ts" />
/// <reference path="../TitanDataModel.ts" />
/// <reference path="../../interfaces/ITitanDataProvider.ts" />
/// <reference path="config/TitanTestingConfig.ts" />

module Zen.CasinoSystemAdapter {

    // tslint:disable: completed-docs

    /**
     * This interface defines the structure of the Experiment Analytics Data to be logged.
     * 
     * Defined internally by Titan; no source documentation is provided there either
     */
    interface IExperimentAnalyticsData {
        experimentInstanceId: number;
        variantId: number;
    }

    /**
     * This interface defines the structure of the Experiment information returned to the game.
     * 
     * Defined internally by Titan; no source documentation is provided there either
     */
    interface IGameExperimentData {
        experimentInstanceId: number;
        experimentLabel: string;
        variantId: number;
        variantLabel: string;
    }

    // tslint:enable: completed-docs

    /**
     * Data Manager provider for regulatory settings, provided through specific calls to the Titan core API.
     */
    export class TitanTestingProvider extends BaseSubscribable implements ITitanDataProvider {

        private _model: TitanDataModel;
        private _experiments: IGameExperimentData[] = [];
        private _config: TitanTestingConfig;

        /**
         * The name of this container.
         */
        public readonly name: string = "TitanTestingProvider";

        /**
         * The class constructor
         */
        public constructor( model: TitanDataModel, jsonConfig: any ) {
            super();
            this._model = model;
            this._config = new TitanTestingConfig( jsonConfig );

            // Auto-select the default variants
            for ( let experiment of this._config.experimentDefinitions ) {
                for ( let variant of experiment.variants ) {
                    if ( variant.isControl ) {
                        experiment.activeVariantKey = variant.variantKey;
                        break;
                    }
                }
            }
        }

        /**
         * Releases resources held by this object and unsubscribes from all subscriptions.
         */
        public destroy(): void {
            this._model = undefined;
            this._config = undefined;
            this._experiments = undefined;
            super.destroy();
        }

        /**
         * Called when the Titan Client adapter is registered
         */
        public register(): void {
            if ( this._config.useApi ) {
                let experimentPromise = this._model.gameApi.abtesting.getExperiments();
                if ( experimentPromise ) {
                    experimentPromise.then( this.getExperimentsResponse.bind( this ) );
                }
            }

            this.subscribe( Zen.Slots.ClientMessage.REQUEST_ANALYTICS_DATA + ":Game_Ready", this.onRequestAnalytics.bind( this ) );
        }

        /**
         * Gets a data value from the container
         * @param propertyName The property name
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case Zen.ABTesting.ABTestingData.EXPERIMENT_VARIANT:
                    value = this.getExperiment( param )?.activeVariantKey;
                    break;
            }

            return ( value as T );
        }

        private getExperiment( key: string ): ITitanExperiment {

            for ( let experiment of this._config.experimentDefinitions ) {
                if ( experiment.experimentKey === key ) {
                    return experiment;
                }
            }

            zenDiagnostics.warn( "TitanTestingProvider.getExperiment: Configured experiment not found : " + key );
            return undefined;
        }

        private findVariant( experimentData: IGameExperimentData ): ITitanVariant {
            let experiment = this.getExperiment( experimentData.experimentLabel );
            if ( experiment ) {
                if ( experiment.variants ) {
                    for ( let variant of experiment.variants ) {
                        if ( variant.variantKey === experimentData.variantLabel ) {
                            if ( !variant.variantId ) {
                                variant.variantId = experimentData.variantId;
                            }
                            return variant;
                        }
                    }
                }
            }
            return undefined;
        }

        private getExperimentsResponse( experiments: IGameExperimentData[] ): void {
            this._experiments = [];

            if ( experiments && ( experiments.length > 0 ) ) {
                for ( let experiment of experiments ) {
                    let configExperiment = this.getExperiment( experiment.experimentLabel );
                    if ( configExperiment ) {
                        if ( !configExperiment.experimentInstanceId ) {
                            configExperiment.experimentInstanceId = experiment.experimentInstanceId;
                        }

                        let variant = this.findVariant( experiment );

                        if ( variant ) {
                            configExperiment.activeVariantKey = variant.variantKey;

                            this._experiments.push( experiment );
                        }

                        zenDiagnostics.info(
                            "[EXPERIMENT]: " +
                            configExperiment.experimentKey + " = " +
                            configExperiment.activeVariantKey
                        );
                    }
                }
            }

            let analyticsData: IExperimentAnalyticsData[] = [];
            for ( let definition of this._experiments ) {
                const analyticsNode: IExperimentAnalyticsData = {
                    experimentInstanceId: definition.experimentInstanceId,
                    variantId: definition.variantId
                };
                analyticsData.push( analyticsNode );
            }

            this._model.gameApi.abtesting.recordExperiments( analyticsData );
        }

        private onRequestAnalytics( msg: IMessage ): boolean {
            if ( this._config && msg && ( msg.parcel !== undefined ) ) {
                for ( let experiment of this._config.experimentDefinitions ) {
                    if ( !StringUtilities.isNullOrEmpty( experiment.analyticsKey ) ) {
                        msg.parcel[experiment.analyticsKey] = ( experiment.activeVariantKey ?? "" );
                    }
                }
            }
            return true;
        }
    }
}