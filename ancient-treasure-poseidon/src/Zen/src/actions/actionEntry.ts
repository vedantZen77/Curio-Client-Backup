module Zen {

    /**
     * Represents a single entry in an action queue. Wraps an action and contains extra properties which determine the
     * execution status of the action based on game context.
     */
    export class ActionEntry implements IActionEntry {

        /**
         * The action which this entry wraps and which will be executed when this entry is the next one in the queue.
         */
        public readonly action: IAction;

        /**
         * The conditions which must pass for this entry's action to be added to the queue.
         */
        public readonly addConditions: IEvaluator;

        /**
         * The conditions which must pass for this entry's action to be executed when it is next in the queue.
         */
        public readonly executeConditions: IEvaluator;

        /**
         * Stands up a new action entry which can be added to an action queue via queue.add(entry).
         * @param action The action which this entry should wrap.
         * @param addConditions Optional. The conditions which must pass for this action to be added to the queue.
         * @param executeConditions Optional. The conditions which must pass for this action to be executed when it is next in the queue.
         */
        public constructor( action: IAction, addConditions?: IEvaluator, executeConditions?: IEvaluator ) {
            this.action = action;
            this.addConditions = addConditions;
            this.executeConditions = executeConditions;
        }

        /**
         * Takes in an object regardless of whether it's a raw action or is already a wrapped action entry and returns it as a wrapped entry.
         * This allows for classes which handle actions to agnostically determine if a passed object is already wrapped as an action entry.
         * @param action The action to wrap. Returned as-is if it's already an action entry.
         * @returns An action entry containing the passed action, or the passed value if it was already an entry.
         */
        public static wrapAction( action: IAction | ActionEntry ): IActionEntry {
            if ( action instanceof ActionEntry ) {
                return action;
            } else {
                return new ActionEntry( action );
            }
        }

        /**
         * Takes in an array of object regardless of whether they're raw actions or already wrapped action entries and returns them as wrapped entries.
         * This allows for classes which handle actions to agnostically determine if passed objects are already wrapped as action entries.
         * @param actions The actions to wrap. Elements which already wrapped action entries are left as-is.
         * @returns An array of action entries.
         */
        public static wrapActions( actions: ActionEntry[] | BaseAction[] ): IActionEntry[] {
            for ( let i = 0; i < actions.length; i++ ) {
                actions[i] = ActionEntry.wrapAction( actions[i] );
            }
            return actions as IActionEntry[];
        }
    }
}