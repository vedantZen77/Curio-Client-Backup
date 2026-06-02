module Zen {
    /**
     * Enumeration of game sub-states
     */
    export enum GameSubstate {
        /**
         * State is not active
         */
        INACTIVE = "inactive",

        /**
         * State is starting, but is not in progress yet
         */
        STARTING = "starting",

        /**
         * State is currently in progress, but has not just started or just finished
         */
        IN_PROGRESS = "inProgress",

        /**
         * State has just finished
         */
        COMPLETED = "completed"
    }
}