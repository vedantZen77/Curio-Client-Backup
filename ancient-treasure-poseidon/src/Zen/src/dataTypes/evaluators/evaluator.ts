module Zen {

    /**
     * A simple evaluator that can be passed an evaluate function in its constructor.
     */
    export class Evaluator implements Zen.IEvaluator {

        /**
         * Stands up a new basic evaluator which uses the provided function as its evaluate() callback.
         * @param evaluateFunction The function to reassign evaluate to as a callback.
         */
        public constructor( evaluateFunction: ( context?: any ) => boolean ) {
            this.evaluate = evaluateFunction;
        }

        /**
         * Returns the result of the 
         * @param context Optional. The context to pass to the evaluate function which was provided on creation.
         */
        public evaluate( context?: any ): boolean {
            return true;
        }
    }
}