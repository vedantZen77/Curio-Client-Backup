module Zen {

    /**
     * Holds information related to an interaction event
     */
    export interface IInteractionData {

        /**
         * This point stores the global coords of where the event happened
         */
        global: Vector2;

        /**
         *  A DOM event that was captured
         */
        originalEvent: MouseEvent | TouchEvent | PointerEvent;
    }
}
