/// <reference path="../core/baseSubscribable.ts" />

module Zen {

    /**
     * Provides a base class from which all actions should inherit.
     */
    export abstract class BaseAction extends BaseSubscribable implements IAction {

        /**
         * The callback to run when this action completes performing its behavior.
         * This can be set externally via setup().
         */
        protected _onCompleteCallback: ( action: IAction ) => void;

        /**
         * Set TRUE when skip is called and prevents the completion callback from being called.
         */
        protected _wasSkipped: boolean = false;

        /* DEBUG_START */
        /**
         * Extra parameters that are logged out when this action is run from a queue that
         * has a debug logger attached.
         */
        public debugParams: any;
        /* DEBUG_END */

        /**
         * Creates a new action.
         * @param queue The action queue to which this action belongs.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public abstract execute(): void;

        /**
         * Sets up the action. Occurs prior to execution.
         */
        public setup( onCompleteCallback: ( action: IAction ) => void ): void {
            this._onCompleteCallback = onCompleteCallback;
        }

        /**
         * Completes this action. Calls onActionComplete on the queue which owns this action.
         */
        public complete(): void {
            if ( this._wasSkipped ) {
                return;
            }

            this.unregisterAllSubscriptions();

            if ( this._onCompleteCallback === undefined ) {
                zenDiagnostics.error( "Action does not have a callback reference; it was likely already completed. Check the logic in your action to ensure" +
                    " `complete` is not being called more than once, and all messages are properly being unsubscribed" );
            } else {
                this._onCompleteCallback( this );
                this._onCompleteCallback = undefined;
            }

            this.destroy();
        }

        /**
         * Skips this action. Does not call onActionComplete on the queue which owns this action.
         */
        public skip(): void {
            this._wasSkipped = true;
            this.unregisterAllSubscriptions();
            this.destroy();
        }
    }
}