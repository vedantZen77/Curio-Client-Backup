module Zen {

    /**
     * Provides an interface for object destruction.
     */
    export interface IDestroyable {

        /**
         * Removes the destroyable entity from memory. Also sets the reference to destroyable
         * entities array at index @zenId to undefined.
         */
        destroy(): void;
    }
}