module Zen {

    /**
     * The data shape of each entry in a {@link TweenOnMessageBehaviorConfig}.
     */
    export interface ITweenOnMessageBehaviorEntry {

        /**
         * A mapping of tween triggers and their associated messages, which either trigger tweens or send output messages depending on the entry.
         */
        messages: ITweenOnMessageBehaviorMessages;

        /**
         * The tween configuration(s) this object will create and which will be triggered based on the above configured messages.
         */
        tweens: ITweenConfig[];

        /**
         * (Optional) Trigger conditions that must be met for any tweens to be triggered.
         */
        triggerConditions?: Zen.IConditionalDefinition;
    }
}