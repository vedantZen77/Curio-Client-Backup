module Zen {

    /**
     * An action which waits for a MessageListener to complete.  Typically, a MessageListenerStartAction will
     * be queued before this action, which starts the MessageListener listening.  If the required code(s) were posted
     * after the MessageListenerStartAction executes, but before *or* after this action executes, then this action will complete.
     */
    export class MessageListenerWaitAction extends Zen.BaseAction {

        private _listener: MessageListener;
        private _destroyListener: boolean;

        /**
         * Creates a new MessageListenerWaitAction.
         * @param listener The MessageListener to wait for.
         * @param destroyListener Whether the listener should be destroyed when this action completes.
         */
        public constructor( listener: MessageListener, destroyListener = true ) {
            super();
            this._listener = listener;
            this._destroyListener = destroyListener;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy() {
            if ( this._destroyListener ) {
                this._listener?.destroy();
                this._listener = undefined;
            }
            super.destroy();
        }

        /**
         * Executes this action.  If the required code(s) have already been posted
         * (or there is no listener), complete immediately.  Otherwise, wait for the required code(s).
         */
        public execute() {
            if ( !Utilities.exists( this._listener ) || this._listener.listenComplete ) {
                this.complete();
            } else {
                this._listener.setCallback( this.complete.bind( this ) );
            }
        }
    }
}