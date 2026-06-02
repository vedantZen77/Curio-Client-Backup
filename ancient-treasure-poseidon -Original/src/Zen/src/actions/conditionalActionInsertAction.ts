module Zen {

    /**
     * Appends actions based on the true/false result of the provided condition.
     */
    export class ConditionalActionInsertAction extends Zen.BaseAction {

        private _condition: () => boolean;
        private _trueActions: Zen.IAction[];
        private _falseActions: Zen.IAction[];
        private _actionQueue: Zen.IActionQueue;

        /**
         * Creates a new ConditionalActionInsertAction.
         * @param condition The condition to be evaluated.
         * @param actionQueue The action queue to insert actions into.
         * @param trueActions The collection of actions to be inserted if condition returns true.
         * @param falseActions The collection of actions to be inserted if condition returns false.
         */
        public constructor( condition: () => boolean, actionQueue: Zen.IActionQueue, trueActions: Zen.IAction[], falseActions: Zen.IAction[] ) {
            super();

            this._condition = condition;
            if ( !Utilities.exists( condition ) ) {
                throw new Error( "ConditionalActionInsertAction requires parameter 'condition' to be defined." );
            }

            this._actionQueue = actionQueue;
            if ( !Utilities.exists( actionQueue ) ) {
                throw new Error( "ConditionalActionInsertAction requires parameter 'actionQueue' to be defined." );
            }

            this._trueActions = trueActions;
            this._falseActions = falseActions;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            this._condition = undefined;
            if ( this._trueActions !== undefined ) {
                this._trueActions.length = 0;
                this._trueActions = undefined;
            }
            if ( this._falseActions !== undefined ) {
                this._falseActions.length = 0;
                this._falseActions = undefined;
            }
            this._actionQueue = undefined;
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            if ( this._condition() === true ) {
                this._actionQueue.insertMultiple( this._trueActions );
            } else {
                this._actionQueue.insertMultiple( this._falseActions );
            }
            this.complete();
        }
    }
}