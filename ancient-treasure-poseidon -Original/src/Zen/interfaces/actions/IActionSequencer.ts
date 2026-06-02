module Zen {

    /**
     * The contexts which can be handled by a sequencer. They allow for storing data in the sequencer to be passed for 
     * conditional evaluation and inserted into objects via {@link Zen.ObjectUtilities.replaceComplexStrings}. This is
     * mainly modified via {@link Zen.ModifyContextAction}.
     */
    export interface IActionSequencerContext {

        /**
         * The permanent context. This is stood up when the sequencer is created and is never reset as long as it exists.
         */
        permanent: Dictionary<any>;

        /**
         * The temporary context. This is stood up fresh whenever a new queue stack begins execution so it is unique to each
         * entire runthrough of the sequence.
         */
        temporary: Dictionary<any>;
    }

    /**
     * Represents the interface of an action sequencer: an object which handles multiple complex action queues and allows for
     * more dynamic branching between queues.
     */
    export interface IActionSequencer {

        /**
         * The stack of action queues which the sequencer is executing. The top-most one is the one currently running.
         */
        actionQueueStack: ComplexActionQueue[];

        /**
         * The avaliable branches to swap between, i.e. a mapping of action queue names to their configurations.
         * Branching action can result in one of these branches (by name reference) being pushed to the stack.
         */
        branches: Dictionary<IComplexActionQueueConfig>;

        /**
         * The current contexts being handled by the sequencer. These are merged together (temporary overlaying permanent)
         * and allows storing data in the sequencer to be passed for conditional evaluation and inserted into objects via
         * {@link Zen.ObjectUtilities.replaceComplexStrings}.
         */
        contexts: IActionSequencerContext;

        /**
         * Triggered when the action sequencer should swap branches, pushing it to the top of the stack.
         * @param branchName The branch to swap to.
         */
        onBranch( branchName: string ): void;

        /**
         * Triggered when the action sequencer should splice in new actions, pushing them after the current action for
         * the queue which is at the top of the stack.
         * @param newActions The configurations for the new actions which should be spliced in.
         */
        onSplice( newActions: IActionConfig[] ): void;

        /**
         * Triggered when the action sequencer should skip its current queue.
         */
        onSkip(): void;

        /**
         * Triggered when the action sequencer should skip all queues.
         */
        onSkipAll(): void;

        /**
         * The callback for when an action queue should start. This should be subscribed to the trigger messages of
         * each of the configured action queue branches.
         * @param startedQueue The configuration of the queue which is attempting to start.
         * @param triggerMessage The message which triggered this queue to run.
         */
        onQueueStart( startedQueue: IComplexActionQueueConfig, triggerMessage: IMessage ): boolean;

        /**
         * The callback for when an action queue has completed. This is called by the complex action queues on their
         * sequencer reference when they finish so the sequencer can do its appropriate stack handling.
         * @param completedQueue The queue instance which completed its execution.
         */
        onQueueComplete( completedQueue: ComplexActionQueue ): void;
    }
}