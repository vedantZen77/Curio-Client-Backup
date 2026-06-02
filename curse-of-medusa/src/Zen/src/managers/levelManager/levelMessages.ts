module Zen {

    /**
     * Enumeration of all message codes relating to level management
     */
    export enum LevelMessage {

        /**
         * Message code used to load a level.
         */
        LOAD = "LoadLevel",

        /**
         * Message code used to request a level change.
         */
        UNLOAD = "UnloadLevel",

        /**
         * Message code used to request a level change.
         */
        UNLOAD_INACTIVE_LEVELS = "UnloadInactiveLevels",

        /**
         * Message code used when the level manager activates a new level after a change level message.
         */
        ACTIVATE = "ActivateLevel",

        /**
         * Message code used when the level manager deactivates a new level after a change level message.
         */
        DEACTIVATE = "DeactivateLevel",

        /**
         * Message code used when the level manager is to destroy all trace of a level.
         */
        DESTROY = "DestroyLevel",

        /**
         * Message code used when a level is loaded, the name of the level will be appended to the code. "LevelLoaded:"
         */
        LEVEL_LOADED = "LevelLoaded:",

        /**
         * Message code used when a level is unloaded, the name of the level will be appended to the code. "LevelUnloaded:"
         */
        LEVEL_UNLOADED = "LevelUnloaded:",

        /**
         * Message code used when a level calls its preupdate, the name of the level will be appended to the code.
         */
        LEVEL_PREUPDATE = "LevelPreupdate:",

        /**
         * Message code used when a level calls its preupdate, the name of the level will be appended to the code.
         */
        LEVEL_FIRST_UPDATE = "LevelFirstUpdate:",
    }
}