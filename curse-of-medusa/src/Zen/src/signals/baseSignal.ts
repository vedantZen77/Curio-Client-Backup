/// <reference path="baseSignalListener.ts" />

module Zen {

    /**
     * Base signal for all other signals
     */
    export class BaseSignal implements ISignal {

        /**
         * Array of listener functions
         */
        protected _listeners: BaseSignalListener[] = [];

        /**
         * Sets this signal to a destroyed state. Release all memory
         */
        public destroy() {
            this.unregisterAllListeners();
        }

        /**
         * Register the listener function that will be called on emit
         * @param parent The parent object of the listener
         * @param func The listener function to register
         */
        public registerListener( parent: ISignalListener, func: Function ): void {
            this._listeners.push( new BaseSignalListener( parent, func ) );
        }

        /**
         * Unregister the listener
         * @param parent The parent object of the listener
         */
        public unregisterListener( parent: ISignalListener ): void {
            for ( let i = 0; i < this._listeners.length; i++ ) {
                if ( this._listeners[i].parent === parent ) {
                    this._listeners.splice( i, 1 );
                    break;
                }
            }
        }

        /**
         * Indicates whether the provided signal listener is listening to this signal.
         * @param parent The signal listener whose listening status should be checked.
         * @returns True if the provided object is listening to this signal, otherwise false.
         */
        public isListening( parent: ISignalListener ): boolean {
            for ( const listener of this._listeners ) {
                if ( listener.parent === parent ) {
                    return true;
                }
            }
            return false;
        }

        /**
         * Unregister all listeners
         */
        public unregisterAllListeners(): void {
            this._listeners.length = 0;
        }

        /**
         * Emit signal and fire to all registered listeners
         * @param args any[]
         */
        public emit( ...args: any[] ): void {
            for ( const listener of this._listeners ) {
                listener.listenerFunction.call( this, ...args );
            }
        }
    }
}