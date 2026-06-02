module Zen {

    /**
     * Represents the configuration for a complex action queue: a more involved version which supports conditionals and
     * automated trigger/looping logic. These are often controlled by an {{IActionSequencer}}.
     */
    export interface IComplexActionQueueConfig extends IActionQueueConfig {

        /**
         * An array of message codes which should cause this action queue to trigger.
         */
        triggerMessages: string[];

        /**
         * The conditions which must pass when a triggerMessage is received for the action queue to start.
         * The parcel of the triggering message is passed as the conditional context.
         */
        triggerConditions: Conditional;

        /**
         * The path to the field within the owning sequencer's context which should store the parcel of the message which
         * triggered this action queue to run. If not set, the parcel won't be stored.
         */
        triggerParcelStorageField: string;

        /**
         * An array of message codes which should cause this action queue to skip to its end and immediately complete.
         */
        skipMessages: string[];

        /**
         * The conditions which must pass when a skipMessage is received for the action queue to be skipped.
         * The parcel of the skip message is passed as the conditional context.
         */
        skipConditions: Conditional;

        /**
         * Whether or not this action queue should loop, immediately rebuilding and starting again on completion.
         */
        loop: boolean;

        /**
         * Whether or not this action queue should clear out and rebuilt itself on every execution.
         */
        rebuildOnExecute: boolean;
    }
}