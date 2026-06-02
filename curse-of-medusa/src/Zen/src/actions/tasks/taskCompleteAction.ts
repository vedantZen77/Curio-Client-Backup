module Zen {

    /**
     * An action which performs a callback to notify the caller that a task has completed.
     * This action should be included as the last item in all tasks.
     * The action is immediately completed upon execution.
     */
    export class TaskCompleteAction extends BaseAction {
        private _callback: BaseTaskCompleteCallback;
        private _task: BaseTask;

        /**
         * Creates a new callback action.
         * @param queue The action queue to which this action belongs.
         * @param callback The callback to be made on execute.
         */
        public constructor( callback: BaseTaskCompleteCallback, task: BaseTask ) {
            super();
            this._callback = callback;
            this._task = task;
        }

        /**
         * Destroys this action.
         */
        public destroy(): void {
            super.destroy();
            this._callback = undefined;
            this._task = undefined;
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            this._callback( this._task );
            this.complete();
        }
    }
}