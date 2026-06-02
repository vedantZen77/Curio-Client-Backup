module Zen {

    /**
     * Represents an action to be used in an IActionQueue
     */
    export interface IAction extends IDestroyable {

        /* DEBUG_START */
        /** Debug parameters. */
        debugParams: any;
        /* DEBUG_END */

        /**
         * Sets up the action. Occurs prior to execution.
         */
        setup( onCompleteCallback: ( action: IAction ) => void ): void;

        /**
         * Executes this action.
         */
        execute(): void;

        /**
         * Completes this action. This will typically call onActionComplete on the queue which owns this action.
         */
        complete(): void;

        /**
         * Skips this action. Does not call onActionComplete.
         */
        skip(): void;
    }
}