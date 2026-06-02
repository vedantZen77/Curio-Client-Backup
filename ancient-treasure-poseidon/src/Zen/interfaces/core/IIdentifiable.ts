module Zen {

    /**
     * Provides an interface for indexible objects.
     */
    export interface IIdentifiable extends IMessageHandler, IDestroyable {

        /**
         * The index into the static array of destroyable entity references.
         */
        readonly zenId: number;
    }
}