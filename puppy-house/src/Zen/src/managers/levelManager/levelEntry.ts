module Zen {

    /**
     * Local load-update cycle state definitions for each level.
     */
    export enum LevelState {

        /**
         * This entry must be initialized.
         */
        INITIALIZATION_REQUIRED,

        /**
         * This entry is currently initializing.
         */
        INITIALIZING,

        /**
         * This entry is currently preloading.
         */
        PRELOADING,

        /**
         * This entry is currently loading.
         */
        LOADING,

        /**
         * This entry needs a pre-update
         */
        PREUPDATING,

        /**
         * This entry is currently updating.
         */
        UPDATING,

        /**
         * This entry is currently inactive.
         */
        INACTIVE,

        /**
         * This entry is currently unloading.
         */
        UNLOADING,
    }
}
