module Zen.Data {

    /**
     * Enumeration of Engine data keys
     */
    export enum Engine {

        /**
         * Gets or sets the current engine time scale
         */
        TIME_SCALE = "Zen.Data.Engine.TIME_SCALE",

        /**
         * Get a unique number not used anywhere else in this engine instance.
         */
        UNIQUE_NUMBER = "Zen.Data.Engine.UNIQUE_NUMBER",

        /**
         * Returns the identifier for the current viewport.
         * @type {string}
         */
        VIEWPORT_ID = "Zen.Data.Engine.VIEWPORT_ID"
    }
}
