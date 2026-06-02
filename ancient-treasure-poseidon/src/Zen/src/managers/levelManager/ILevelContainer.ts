/// <reference path="../../graphics/baseContainerObject.ts" />
module Zen {

    /**
     * This is the container for a level. This always exists on the stage, and is created
     * upon engine start.
     */
    export interface ILevelContainer extends IContainerObject {

        /**
         * The position of the level container on the stage
         */
        index: number;

        /**
         * The level object for this entry.
         */
        level: ILevel;

        /**
         * The state of this entry.
         */
        state: LevelState;

        /**
         * Indicates if preloading has completed for this entry.
         */
        preloadingCompleted: boolean;

        /**
         * TRUE if the level has completed its first update
         */
        firstUpdate: boolean;

        /**
         * The level configuration
         */
        config: Dictionary<any>;

        /**
         * Update loop
         * @param dt 
         */
        update( dt: number ): void;

        /**
         * Unload the attached level
         */
        unload(): void;

        /**
         * Pause the level
         */
        pause(): void;

        /**
         * Resume the level
         */
        resume(): void;
    }
}