module Zen {

    /**
     * This is the container for a level. This always exists on the stage, and is created
     * upon engine start.
     */
    export class PixiLevelContainer extends PixiContainerObject implements ILevelContainer {

        /**
         * The position of the level container on the stage
         */
        public index: number;

        /**
         * The level object for this entry.
         */
        public level: ILevel;

        /**
         * The state of this entry.
         */
        public state: LevelState = LevelState.INITIALIZATION_REQUIRED;

        /**
         * Indicates if preloading has completed for this entry.
         */
        public preloadingCompleted: boolean = false;

        /**
         * TRUE if the level has completed its first update
         */
        public firstUpdate: boolean = false;

        /**
         * The level configuration
         */
        public config: Dictionary<any> = {};

        /**
         * Performs updates on this level container.
         * @param dt The delta time in seconds since the last update.
         */
        public update( dt: number ): void {
            if ( this.level ) {
                this.level.update( dt );
            }
        }

        /**
         * Unload the attached level
         */
        public unload(): void {
            if ( this.level ) {
                this.level.unload();
            }
        }

        /**
         * Destroy the container
         */
        public destroy(): void {
            if ( this.level ) {
                this.level.destroy();
                this.level = undefined;
            }

            this.state = undefined;
            this.preloadingCompleted = false;
            this.config = undefined;

            super.destroy();
        }

        /**
         * Pause the level
         */
        public pause(): void {
            if ( this.level ) {
                this.level.pause();
            }
        }

        /**
         * Resume the level
         */
        public resume(): void {
            if ( this.level ) {
                this.level.resume();
            }
        }
    }
}