/// <reference path="../const/interactionConsts.ts" />

module Zen {

    /**
     * Provides utility methods for handling user interactions.
     */
    export class InteractionUtilities {

        /**
         *  Names of all valid interaction events.
         */
        public static interactionEventNames: string[] = [
            InteractionConsts.CLICK,
            InteractionConsts.MOUSE_DOWN,
            InteractionConsts.MOUSE_MOVE,
            InteractionConsts.MOUSE_OUT,
            InteractionConsts.MOUSE_OVER,
            InteractionConsts.MOUSE_UP,
            InteractionConsts.MOUSE_CLICK,
            InteractionConsts.MOUSE_UP_OUTSIDE,
            InteractionConsts.RIGHT_CLICK,
            InteractionConsts.RIGHT_DOWN,
            InteractionConsts.RIGHT_UP,
            InteractionConsts.RIGHT_UP_OUTSIDE,
            InteractionConsts.TAP,
            InteractionConsts.TOUCH_END,
            InteractionConsts.TOUCH_END_OUTSIDE,
            InteractionConsts.TOUCH_MOVE,
            InteractionConsts.TOUCH_START,

            // For video
            InteractionConsts.ENDED
        ];

        /**
         * Checks if the provided interaction name is a valid and accepted one.
         * @param name Name of the interaction event name to validate.
         * @returns True if the specified name is that of a valid interaction event.
         */
        public static validateInteractionEventName( name: string ): boolean {
            return this.interactionEventNames.indexOf( name ) >= 0;
        }
    }
}