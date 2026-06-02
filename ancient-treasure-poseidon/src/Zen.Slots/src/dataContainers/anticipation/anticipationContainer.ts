/// <reference path="../../enums/anticipation/anticipationData.ts" />
/// <reference path="../../config/anticipation/anticipationConfig.ts" />
/// <reference path="../../dataTypes/anticipationContext.ts" />

module Zen.Slots {

    /**
     * Data Container for configuration information related to anticipation.
     */
    export class AnticipationContainer implements Zen.IDataContainer {

        /**
         * The anticipation configuration
         */
        protected _anticipationConfig: AnticipationConfig;

        /**
         * The Slot Evaluation Configuration
         */
        protected _evalConfig: SlotEvaluationConfiguration;

        /**
         * The results of the anticipation results
         */
        protected _anticipationAnalysisResults: AnticipationAnalysisForContext;

        /**
         * The name of this container.
         */
        public readonly name: string = "AnticipationContainer";

        /**
         * The class constructor
         */
        public constructor() {
            if ( AssetManager.isAssetLoaded( SlotEvaluationConfiguration.CONFIG_FILE ) ) {
                this.onSlotEvaluationConfigurationLoaded( undefined );
            } else {
                MessagePublisher.subscribe(
                    AssetManager.Messages.AssetLoaded + ":" + SlotEvaluationConfiguration.CONFIG_FILE,
                    this.onSlotEvaluationConfigurationLoaded.bind( this ) );
            }

            if ( AssetManager.isAssetLoaded( AnticipationConfig.CONFIG_FILE ) ) {
                this.onAnticipationConfigurationLoaded( undefined );
            } else {
                MessagePublisher.subscribe(
                    AssetManager.Messages.AssetLoaded + ":" + AnticipationConfig.CONFIG_FILE,
                    this.onAnticipationConfigurationLoaded.bind( this ) );
            }
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._anticipationConfig = undefined;
            this._evalConfig = undefined;

            this._anticipationAnalysisResults = undefined;
        }

        /**
         * Gets a data value from the container
         * @param propertyName The property name
         */
        public getValue<T>( propertyName: string, data?: any ): T {
            let value: any;

            switch ( propertyName ) {

                case AnticipationData.STATE:
                    value = this.getAnticipationStates( data as AnticipationContext );
                    break;
                case AnticipationData.SYMBOLS:
                    value = this._anticipationAnalysisResults.symbolAnticipationStates;
                    break;
                case AnticipationData.COUNT:
                    value = this._anticipationAnalysisResults.totalMatchingCounts;
                    break;
            }

            return ( value as T );
        }

        /**
         * Sets a value on this container.
         * @param propertyName Property name
         * @param value Value to set
         * @param param Optional parameter
         */
        public setValue<T>( propertyName: string, value: T, param?: any ): boolean {
            switch ( propertyName ) {

                case AnticipationData.SYMBOLS:
                    this._anticipationAnalysisResults.symbolAnticipationStates = ( value as unknown as Zen.Dictionary<string[][]> );
                    break;
                case AnticipationData.COUNT:
                case AnticipationData.STATE:
                    throw new Error( "Attempting to set '" + propertyName + "', which is read-only!" );
            }

            return undefined;
        }

        /**
         * Analyzes and returns all valid anticipation states for the reels given the current context.
         * @param context The anticipation context for the current spin, describing all factors which can contribute to anticipation.
         * @returns The dictionary of all active anticipation states, indexed by symbol group name.
         */
        private getAnticipationStates( context: AnticipationContext ): Dictionary<string[]> {

            // We're analyzing the anticipation anew, so also redo the symbol anticipation.

            this._anticipationAnalysisResults = undefined;

            if ( !Utilities.exists( this._anticipationConfig ) || !Utilities.exists( this._evalConfig ) ) {
                return undefined;
            }

            if ( !Utilities.exists( context.spinResult ) ) {
                context.spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );
                if ( context.spinResult === undefined ) {
                    return undefined;
                }
            }
            if ( !Utilities.exists( context.spinResult.reelState ) ) {
                return undefined;
            }

            let group = this._evalConfig.groups[context.group];
            const analysisDefinitions: IAnticipationAnalysis[] = this._anticipationConfig.analysisDefinitions[context.group];
            if ( !Utilities.exists( group ) || !Utilities.exists( analysisDefinitions ) ) {
                return undefined;
            }

            this._anticipationAnalysisResults = new AnticipationAnalysisForContext( context, this._evalConfig );

            let states: Dictionary<string[]> = {};
            for ( const analysisDefinition of analysisDefinitions ) {
                analysisDefinition.analyzeAnticipation( this._anticipationAnalysisResults );
            }

            // Undo symbol anticipation states on each reel if the whole reel didn't enter that anticipation state.
            this._anticipationAnalysisResults.clearInvalidSymbolAnticipationStates();

            return this._anticipationAnalysisResults.states;
        }

        private onSlotEvaluationConfigurationLoaded( msg: IMessage ): boolean {
            let assetData = AssetManager.getAssetData( SlotEvaluationConfiguration.CONFIG_FILE );
            if ( assetData !== undefined ) {
                this._evalConfig = new SlotEvaluationConfiguration();
                this._evalConfig.populateFromJson( assetData );
                return true;
            }
            return false;
        }

        private onAnticipationConfigurationLoaded( msg: IMessage ): boolean {
            let assetData = AssetManager.getAssetData( AnticipationConfig.CONFIG_FILE );
            if ( assetData !== undefined ) {
                this._anticipationConfig = new AnticipationConfig();
                this._anticipationConfig.populateFromJson( assetData );
                return true;
            }
            return false;
        }


    }

    Zen.DataManager.registerContainer( new AnticipationContainer() );
}