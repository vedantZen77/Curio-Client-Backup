module Zen.Slots {

    /**
     * Stops the progressive manager if appropriate.
     */
    export class ProgressiveStopAction extends BaseAction {

        /**
         * Creates a new ProgressivePauseAction. Completes immediately.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            ProgressiveManager.stop();
            this.complete();
        }
    }
}