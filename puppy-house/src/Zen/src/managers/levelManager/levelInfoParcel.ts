module Zen {

    /**
     * Holds information about a collection of levels.
     * This parcel should be used as the parcel when sending a message with the code
     * Zen.LevelManager.MESSAGE_LOAD_LEVEL or Zen.LevelManager.MESSAGE_UNLOAD_LEVEL.
     */
    export class LevelInfoParcel {

        private _levelNames: string[] = [];

        /**
         * Creates a new level change parcel. 
         * @param levelNames The names of the levels to be modified. Required.
         */
        public constructor( levelNames: string[] ) {
            this._levelNames = levelNames;
        }

        /**
         * The names of the levels to modify.
         */
        public get levelNames(): string[] {
            return this._levelNames;
        }
    }
}
