/// <reference path="anticipationDefinition.ts" />

module Zen.Slots {

    /**
     * Collection of configuration options for anticipation analysis
     */
    export class AnticipationConfig {

        /**
         * The name of the configuration file.
         */
        public static readonly CONFIG_FILE: string = "anticipationConfig.json";

        /**
         * Collection of AnalyzeAnticipation objects, keyed to the game states.
         */
        public analysisDefinitions: Dictionary<IAnticipationAnalysis[]> = {};

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            for ( let id of Object.keys( jsonConfiguration.reelGroups ) ) {
                let analyzeDefinitionList: IAnticipationAnalysis[] = [];

                for ( let config of jsonConfiguration.reelGroups[id] ) {
                    let definition = new AnticipationDefinition();
                    definition.populateFromJson( config );

                    let typeToCreate = definition.anticipationType;
                    const isWaysGame = ( Zen.DataManager.getValue<string>( Zen.Slots.BetData.GAME_TYPE ) === "Ways" );

                    // If a PAYLINE anticipation and a ways game,
                    // create a SCATTER type
                    if ( typeToCreate === AnticipationType.PAYLINE && isWaysGame ) {
                        typeToCreate = AnticipationType.SCATTER;
                    }

                    const analyzeDefinition = Zen.Factory.create<IAnticipationAnalysis>(
                        typeToCreate, definition, BaseAnticipationAnalysis.FACTORY_CATEGORY );
                    analyzeDefinitionList.push( analyzeDefinition );
                }

                this.analysisDefinitions[id] = analyzeDefinitionList;
            }
        }
    }
}