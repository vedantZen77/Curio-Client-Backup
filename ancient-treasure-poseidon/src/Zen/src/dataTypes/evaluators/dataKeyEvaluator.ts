module Zen {

    /**
     * An evaluator that verifies the value of a data key when evaluated. The target value can be configured just like any of the
     * target values in a conditional as the evaluator uses one internally.
     */
    export class DataKeyEvaluator implements Zen.IEvaluator, Zen.IDestroyable {

        /** The build conditional that will be evaluted. */
        protected _conditional: Zen.Conditional;

        /**
         * Stands up a new data key evaluator.
         * @param dataKey The data key whose value should be evaluated.
         * @param matchedValue The value the data key must match at evaluation for the evaluate calls to pass.
         */
        public constructor( dataKey: string, matchedValue: any ) {

            // Generate a conditional that checks the data key for our matched value.
            const dataKeyConditions = {};
            dataKeyConditions[dataKey] = matchedValue;
            this._conditional = new Zen.Conditional( { dataKeys: [dataKeyConditions] } );
        }

        /**
         * Unloads resources held by this evaluator.
         */
        public destroy(): void {
            this._conditional.destroy();
            this._conditional = undefined;
        }

        /**
         * Returns the result of the conditions evaluation.
         * @param context Optional. The context to pass to the evaluate function which was provided on creation.
         * @returns True if the dataKey passed on creation matches against the passed matchValue, otherwise false.
         */
        public evaluate( context?: any ): boolean {
            return this._conditional.evaluate( context );
        }
    }
}
