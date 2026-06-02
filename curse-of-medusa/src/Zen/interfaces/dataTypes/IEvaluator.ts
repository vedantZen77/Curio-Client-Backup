module Zen {

    /**
     * Represents an object which can perform some sort of logic evaluation and return a boolean value
     * representing the "pass" or "fail" of its evaluation.
     */
    export interface IEvaluator {

        /**
         * Performs some form of logic evaluation and returns a boolean result.
         * @param context Optional. A context that may be passed to the evaluator should it require one.
         */
        evaluate( context?: any ): boolean;
    }
}