module Zen {

    /**
     * An action which performs a callback of the provided function. The action is immediately completed upon execution.
     */
    export class CallbackAction extends BaseAction {
        private _callback: () => void;

        /**
         * Creates a new callback action.
         * @param queue The action queue to which this action belongs.
         * @param callback The callback to be made on execute.
         */
        public constructor( callback: () => void ) {
            super();
            this._callback = callback;
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            this._callback();
            this.complete();
        }
    }
}