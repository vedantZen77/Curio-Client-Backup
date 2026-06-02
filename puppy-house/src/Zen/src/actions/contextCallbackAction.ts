module Zen {

    /**
     * An action which performs a callback of the provided function given a context. The action is immediately completed upon execution.
     */
    export class ContextCallbackAction extends BaseAction {
        private _context: any;
        private _callback: ( context: any ) => void;

        /**
         * Creates a new callback action.
         * @param queue The action queue to which this action belongs.
         * @param callback The callback to be made on execute.
         * @param context The context to be used in the callback.
         */
        public constructor( callback: ( context: any ) => void, context: any ) {
            super();
            this._callback = callback;
            this._context = context;
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            this._callback( this._context );
            this.complete();
        }
    }
}