module Zen {

    /**
     * Manages statistics for spine anuimations.
     */
    export class SpineAnimationStatisticManager {

        /**
         * The total number of Spine objects instantiated.
         */
        public static objectCount: number = 0;

        /**
         * The total number of Spine objects loaded.
         */
        public static loadedObjectCount: number = 0;

        /**
         * The total number of Spine objects unloaded.
         */
        public static unloadedObjectCount: number = 0;

        /**
         * Returns an object containing statistics gathered by this statistics manager.
         */
        public static get stats(): SpineAnimationStatistics {
            zenDiagnostics.log( "SpineObjectCount: " + SpineAnimationStatisticManager.objectCount +
                ", Loads: " + SpineAnimationStatisticManager.loadedObjectCount +
                ", Unloads: " + SpineAnimationStatisticManager.unloadedObjectCount );

            return new SpineAnimationStatistics(
                SpineAnimationStatisticManager.objectCount,
                SpineAnimationStatisticManager.loadedObjectCount,
                SpineAnimationStatisticManager.unloadedObjectCount,
                SpineAnimationStatisticManager.loadedObjectCount - SpineAnimationStatisticManager.unloadedObjectCount
            );
        }
    }
}