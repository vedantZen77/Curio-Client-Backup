
module Zen {

    /**
     * A utility class, typically used by MessageListenerStartAction and MessageListenerWaitAction, that
     * tracks whether a provided list of messages have been received.
     */
    export class MessageListener extends Zen.BaseSubscribable {

        private _codes: string[];
        private _remaining: number;
        private _callback: () => void;

        public constructor( codes: string[] | string, waitForAll: boolean = false ) {
            super();
            this._codes = Zen.ArrayUtilities.wrapAsArray( codes );
            this._remaining = waitForAll ? this._codes.length : 1;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy() {
            this._codes = undefined;
            this._callback = undefined;
            super.destroy();
        }

        /**
         * Returns whether the required code(s) have been posted since the listener started.
         */
        public get listenComplete() {
            return this._remaining === 0;
        }

        /**
         * Starts listening for the provided codes.
         */
        public startListening() {
            this.subscribeAll( this._codes, this.onMessageReceived.bind( this ) );
        }

        /**
         * Sets a callback which will be called when the required codes(s) have been posted, if
         * the required code(s) have not already been posted.
         */
        public setCallback( callback: () => void ) {
            this._callback = callback;
        }

        /**
         * Called when one of the subscribed codes is posted.
         * @param message The message.
         * @returns True, a boolean required for message callbacks. 
         */
        private onMessageReceived( message: Zen.IMessage ): boolean {
            --this._remaining;
            if ( this._remaining === 0 ) {
                this.unsubscribeAll( this._codes );
                if ( this._callback !== undefined ) {
                    this._callback();
                }
            } else {
                this.unsubscribe( message.code );
            }
            return true;
        }
    }
}