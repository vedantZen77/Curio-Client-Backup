module Zen {

    /**
     * A union of all types which are possible to add to an action queue.
     */
    export type ActionQueueEntryType = IAction | IActionEntry;

    /**
     * Represents an action queue to which actions may be added.
     */
    export interface IActionQueue extends IDestroyable {

        /**
         * Returns this action queue's name.
         */
        readonly name: string;

        /**
         * Returns a read-only list of actions defined in this queue.
         */
        readonly actionEntries: ActionEntry[];

        /**
         * Returns whether this action queue is currently running
         */
        readonly isRunning: boolean;

        /**
         * Returns the index of the currently executing action
         */
        readonly actionIndex: number;

        /**
         * Executes this action queue.
         * @param clearOnCompletion Optional. Indicates whether the queue should clear upon completing.
         * @param context Optional. A context to be used along with the queue's execution. May be used different depending on implementation
         * but example use cases are for evaluating a conditional or performing complex string replacements.
         */
        execute( clearOnCompletion?: boolean, context?: any ): void;

        /**
         * Skips the current action as well as the rest of the actions in this queue. complete() is not
         * called against all actions in this queue, nor does the queue itself complete (or send messages if it would normally).
         */
        skip(): void;

        /**
         * Adds the provided action or action entry to this action's queue.
         * @param action The action or entry to be added. Entries are added to the queue as-is, but a raw action can be passed
         * and it will be wrapped as a default {@link ActionEntry} for you.
         */
        add( action: ActionQueueEntryType ): void;

        /**
         * Inserts the provided action or action entry to this action's queue immediately after the currently active action. 
         * @param action The action or entry to be added. Entries are added to the queue as-is, but a raw action can be passed
         * and it will be wrapped as a default {@link ActionEntry} for you.
         */
        insert( action: ActionQueueEntryType ): void;

        /**
         * Inserts the provided actions or action entries to this action's queue immediately after the currently active action. 
         * @param actions The actions or entries to be added. Entries are added to the queue as-is, but a raw action can be passed
         * and it will be wrapped as a default {@link ActionEntry} for you.
         */
        insertMultiple( actions: ActionQueueEntryType[] ): void;

        /**
         * Clears this action queue.
         */
        clear(): void;

        /**
         * A callback to be executed when an action completes. Automatically executes the next action in the queue.
         * @param action The action which has completed.
         */
        onActionComplete( action: IAction ): void;

        /* DEBUG_START */
        /**
         * Attaches an ActionLogger to this action queue for debugging.
         * @param logger    Logger to be attached.
         */
        attachLogger( logger: ActionLogger ): void;
        /* DEBUG_END */
    }
}