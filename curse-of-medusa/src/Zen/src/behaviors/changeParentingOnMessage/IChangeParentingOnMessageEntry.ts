module Zen {

    /**
     * Represents one of the possible entries in a {@link ChangeParentingOnMessageBehaviorConfig}.
     */
    export interface IChangeParentingOnMessageEntry {

        /** The messages which trigger this state, causing its configured reparent settings to be applied. */
        triggerMessages: string[];

        /** The name of the game object which the owning entity should reparent to. */
        parent?: string;

        /** 
         * The new child index within the parent that the owning entity should insert itself at. 
         * 
         * If a new parent is defined, it will insert at this index in the new parent, otherwise it will reindex
         * within the current parent. The index will be clamped to the number of children on the resulting parent.
         */
        index?: number;
    }
}