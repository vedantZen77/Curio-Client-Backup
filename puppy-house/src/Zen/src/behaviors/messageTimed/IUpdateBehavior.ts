module Zen {

    /**
     * A behavior that can have its update loop driven externally by a state machine so that it only runs in a given state.
     * Used by behaviors such as MessageTimed
     */
    export interface IUpdateBehavior extends Zen.IBehavior {

        /**
         * Only runs while another element drives it
         * @param dt {number} - the time since last update
         * @param parcel {any} - extra data not used in this case
         */
        triggerUpdate( dt: number, parcel?: any ): void;
    }
}