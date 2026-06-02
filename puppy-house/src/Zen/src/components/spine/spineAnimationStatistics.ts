module Zen {

    /**
     * Represents a set of statistics about spine animation resource use.
     */
    export class SpineAnimationStatistics {

        /**
         * The total number of Spine objects instantiated.
         */
        public objectCount: number;

        /**
         * The total number of Spine objects loaded.
         */
        public loadedObjectCount: number;

        /**
         * The total number of Spine objects unloaded.
         */
        public unloadedObjectCount: number;

        /**
         * The difference between the number of loaded versus unloaded spine objects.
         */
        public loadedObjectDelta: number;

        /**
         * Creates a new instance of spine animation statistics. Used by SpineAnimationStatisticManager.
         * @param objectCount The total number of Spine objects instantiated.
         * @param loadedCount The total number of Spine objects loaded.
         * @param unloadedCount The total number of Spine objects unloaded.
         * @param delta The difference between the number of loaded versus unloaded spine objects.
         */
        public constructor( objectCount: number, loadedCount: number, unloadedCount: number, delta: number ) {
            this.objectCount = objectCount;
            this.loadedObjectCount = loadedCount;
            this.unloadedObjectCount = unloadedCount;
            this.loadedObjectDelta = delta;
        }
    }
}