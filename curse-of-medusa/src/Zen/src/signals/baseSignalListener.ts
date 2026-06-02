module Zen {

    /**
     * Container for signal listener callbacks
     */
    export class BaseSignalListener {
        /**
         * The parent object of the listener
         */
        public parent: ISignalListener;

        /**
         * The callback function for the listener
         */
        public listenerFunction: Function;

        /**
         * Create a new signal listener container
         * @param parent The parent object
         * @param listener The listener
         */
        public constructor( parent: ISignalListener, listener: Function ) {
            this.parent = parent;
            this.listenerFunction = listener;
        }
    }
}