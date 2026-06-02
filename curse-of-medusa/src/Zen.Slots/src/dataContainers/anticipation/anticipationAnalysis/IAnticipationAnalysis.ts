module Zen.Slots {
    /**
     * Interface for the AnalyzeAnticipation classes
     * Used in the AnticipationContainer.
     */
    export interface IAnticipationAnalysis extends IFactoryProduct {

        /**
         * The method to perform the analysis of the AnticipationContext.
         * 
         * @param context The AnticipationContext to analyze
         * @param container A reference to the AnticipationContainer
         * @param states The results of the analysis.
         */
        analyzeAnticipation( analysisResults: AnticipationAnalysisForContext ): void;
    }
}