module Zen {

    /**
     * Represents an adapter object which is used for interfacing with a 
     * 3rd party library.
     */
    export interface IAdapterObject extends IDestroyable {

        /**
         * Gets/Sets the internal data
         */
        internalData: any;
    }
}