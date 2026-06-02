module Zen.Slots {
    /**
     *  Adding the pauseAtIntervals parameter to IRichCountupStartData 
     */
    export interface IRichCountupWithIntervalStartData extends IRichCountupStartData {

        /**
         * The values to pause the count-up.
         * An empty array or undefined will not pause the count-up
         * (Behave as richCountupBehavior)
         */
        pauseAtIntervals: [number];
    }
}