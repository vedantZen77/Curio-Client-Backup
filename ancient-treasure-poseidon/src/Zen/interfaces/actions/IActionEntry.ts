module Zen {

    /**
     * Represents the data shape for an action wrapping entry which can be added to an action queue.
     */
    export interface IActionEntry {

        /**
         * The action which this entry wraps and which will be executed when this entry is the next one in the queue.
         */
        action: IAction;

        /**
         * The evaluator which must pass for this entry's action to be added to the queue.
         */
        addConditions: IEvaluator;

        /**
         * The evaluator which must pass for this entry's action to be executed when it is next in the queue.
         */
        executeConditions: IEvaluator;

    }
}