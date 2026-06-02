module Zen {

    /**
     * Represents the standard config schema of a configured action queue.
     */
    export interface IActionQueueConfig {

        /**
         * The name of this action queue.
         */
        name: string;

        /**
         * The actions within this queue.
         */
        actions: IActionConfig[];
    }
}