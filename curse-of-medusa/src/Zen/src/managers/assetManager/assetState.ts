module Zen {

    /**
     * The current state of an asset or an asset set
     */
    export enum AssetState {

        /**
         * Asset or asset set still has assets pending but is not actively downloading them
         */
        PENDING,

        /**
         * Asset or asset set is being actively downloaded
         */
        IN_PROGRESS,

        /**
         * Asset is downloaded, but awaiting dependencies, so has not fully completed processing
         */
        AWAITING_DEFERRED_PROCESSING,        

        /**
         * Asset or asset set is done downloading and processing
         */
        COMPLETED
    }
}