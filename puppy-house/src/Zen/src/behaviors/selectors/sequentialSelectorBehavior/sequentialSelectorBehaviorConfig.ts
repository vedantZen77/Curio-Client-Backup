module Zen {

    /**
     * Represents the configuration for a SequentialSelectorBehavior behavior.
     */
    export class SequentialSelectorBehaviorConfig extends BaseSelectorBehaviorConfig {

        /**
         * Create an instance of a behavior using this config and return it
         */
        public createSelector(): BaseSelectorBehavior {
            return new SequentialSelectorBehavior( this );
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( SequentialSelectorBehaviorConfig, SequentialSelectorBehavior, "sequentialSelector" ) );
}