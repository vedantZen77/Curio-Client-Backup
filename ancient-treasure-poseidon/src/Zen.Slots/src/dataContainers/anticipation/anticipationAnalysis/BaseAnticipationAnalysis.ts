module Zen.Slots {
    /**
     * Base class for the AnticipationAnalysis classes.
     */
    export abstract class BaseAnticipationAnalysis implements IAnticipationAnalysis {
        /**
         * The category to use for the Zen.Factory
         */
        public static readonly FACTORY_CATEGORY: string = "AnalyzeAnticipation";

        /**
         * Store the definition for this anticipation
         * common for all the AnticipationAnalysis classes.
         */
        protected _anticipationDefinition: AnticipationDefinition;

        /**
         * The type of this anticipation from AnticipationTypes
         */
        public type: AnticipationType;

        /**
         * Data passed from the Factory when creating this object
         * Currently only the AnticipationDefinition.
         * @param params The AnticipationDefinition from the configuration
         */
        public applyParams( params: any ): void {
            this._anticipationDefinition = params as AnticipationDefinition;
        }

        /**
         * Stub for the method to perform the analyzing.
         * @param analysisResults the object to process and store the results
         */
        public abstract analyzeAnticipation( analysisResults: AnticipationAnalysisForContext ): void;

        /**
         * Perform the reel alignment check
         * @param analysisResults the results object to process the check
         */
        protected performReelAlignmentCheck( analysisResults: AnticipationAnalysisForContext ) {
            if ( this._anticipationDefinition.requiresAlignment ) {
                analysisResults.analyzeReelAlignment( this._anticipationDefinition.symbols,
                    this._anticipationDefinition.alignmentSymbolGroups,
                    this._anticipationDefinition.symbolGroups );
            }
        }

        /**
         * Check to see if the conditions defined in the anticipation
         * definition are meet to perform this analysis.
         * @param context the context for the conditions.
         */
        protected shouldPerformAnalysis( context: AnticipationContext ): boolean {
            return ( this._anticipationDefinition.conditions?.evaluate( context ) ) ?? true;
        }
    }
}