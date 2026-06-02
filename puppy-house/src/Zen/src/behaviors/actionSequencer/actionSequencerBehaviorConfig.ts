/// <reference path="../../managers/behaviorManager.ts" />

module Zen {

    /**
     * Represents the configuration for an ActionSequencer.
     */
    export class ActionSequencerBehaviorConfig extends BaseBehaviorConfig implements IActionSequencerConfig {

        /**
         * The current contexts being handled by the sequencer. These are merged together (temporary overlaying permanent)
         * and allows storing data in the sequencer to be passed for conditional evaluation and inserted into objects via
         * {@link Zen.ObjectUtilities.replaceComplexStrings}.
         */
        public contexts: {

            /**
             * The permanent context. This is stood up when the sequencer is created and is never reset as long as it exists.
             */
            permanent: Dictionary<any>;

            /**
             * The temporary context. This is stood up fresh whenever a new queue stack begins execution so it is unique to each
             * entire runthrough of the sequence.
             */
            temporary: Dictionary<any>;
        };

        /**
         * A mapping of action sequence names to their configurations.
         */
        public actionQueues: Dictionary<IComplexActionQueueConfig> = {};

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.actionQueues = jsonConfiguration.actionQueues;
            this.contexts = {
                permanent: ObjectUtilities.getDeep( jsonConfiguration, "contexts.permanent", {} ),
                temporary: ObjectUtilities.getDeep( jsonConfiguration, "contexts.temporary", {} ),
            };
        }
    }

    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( ActionSequencerBehaviorConfig, ActionSequencerBehavior, "actionSequencer" ) );
}