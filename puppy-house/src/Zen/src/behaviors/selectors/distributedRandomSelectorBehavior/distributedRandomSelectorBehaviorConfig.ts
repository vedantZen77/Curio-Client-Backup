/// <reference path="../randomSelectorBehavior/randomSelectorBehaviorConfig.ts" />
module Zen {

    /**
     * Represents the configuration for a DistributedRandomSelectorBehavior behavior. 
     */
    export class DistributedRandomSelectorBehaviorConfig extends RandomSelectorBehaviorConfig {

        /**
         * Create an instance of a behavior using this config and return it
         */
        public createSelector(): BaseSelectorBehavior {
            return new DistributedRandomSelectorBehavior( this );
        }
    }
    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( RandomSelectorBehaviorConfig, RandomSelectorBehavior, "distributedRandomSelector" ) );
}