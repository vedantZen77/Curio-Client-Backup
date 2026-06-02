module Zen {

    /**
     * Describes a modified mouse event that has been processed by the interaction manager
     * Add to this as needed
     */
    export interface IMouseEvent extends Event {

        /**
         *  Holds information related to an interaction event
         */
        data: IInteractionData;
    }
}
