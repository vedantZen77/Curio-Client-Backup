module Zen {

    /**
     * A successor to IBehaviorConfig that includes the tags array.
     */
    export interface ITaggableBehaviorConfig extends IBehaviorConfig {

        /**
         * A list of strings to which this behavior is tagged for message delivery purposes.
         */
        tags: string[];

    }
}