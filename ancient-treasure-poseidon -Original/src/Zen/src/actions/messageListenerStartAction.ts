
module Zen {

    /**
     * An action which starts a MessageListener.  Typically, a MessageListenerWaitAction will be queued after
     * this action, which waits for the required codes(s) to be posted.  If the required code(s) were posted
     * after this action executes, but before *or* after the corresponding MessageListenerWaitAction executes,
     * then the MessageListenerWaitAction will complete.
     */
    export class MessageListenerStartAction extends Zen.BaseAction {

        private _listener: MessageListener;

        /**
         * Creates a new MessageListenerStartAction.
         * @param listener The MessageListener to start when the action executes.
         */
        public constructor( listener: MessageListener ) {
            super();
            this._listener = listener;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy() {

            // Clear the reference to the listener, but don't destroy it, so it survives destruction
            // of this action.
            this._listener = undefined;
            super.destroy();
        }

        /**
         * Executes this action.  Completes immediately.
         */
        public execute() {
            this._listener.startListening();
            this.complete();
        }
    }
}