/// <reference path="../../managers/behaviorManager.ts" />

module Zen {

    /**
     * Represents the configuration for an ActionSequencer.
     */
    export interface IActionSequencerConfig {

        /**
         * The contexts which can be handled by a sequencer. They allow for storing data in the sequencer to be passed for
         * conditional evaluation and inserted into objects via {@link Zen.ObjectUtilities.replaceComplexStrings}. This is
         * mainly modified via {@link Zen.ModifyContextAction}.
         */
        contexts: IActionSequencerContext;

        /**
         * A mapping of action sequence names to their configurations.
         */
        actionQueues: Dictionary<IComplexActionQueueConfig>;
    }
}