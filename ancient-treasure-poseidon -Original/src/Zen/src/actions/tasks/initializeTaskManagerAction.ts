module Zen {

    /**
     * An action which initializes the task manager.
     */
    export class InitializeTaskManagerAction extends BaseAction {

        /**
         * Creates a new InitializeTaskManager action.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            TaskManager.initialize();
            this.complete();
        }
    }
}