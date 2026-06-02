module Zen {

    /**
     * Represents a signal dictionary where the key is the name of the signal
     * and the value is the actual signal
     */
    export type SignalDictionary = Dictionary<ISignal>;

    /**
     * ISignal interface
     */
    export interface ISignal {

        /**
         * Sets this signal to a destroyed state. Release all memory
         */
        destroy(): void;

        /**
         * Register the listener function that will be called on emit
         * @param parent The parent object of the listener
         * @param func The listener function to register
         */
        registerListener( parent: ISignalListener, func: Function ): void;

        /**
         * Unregister the listener
         * @param parent The parent object of the listener
         */
        unregisterListener( parent: ISignalListener ): void;

        /**
         * Unregister all listeners
         */
        unregisterAllListeners(): void;

        /**
         * Emit signal and fire to all registered listeners
         * @param args any[]
         */
        emit( ...args: any[] ): void;
    }
}