module Zen {

    /**
     * Represents the standard config schema of a configured action.
     */
    export interface IActionConfig {

        /**
         * The type of action this represents. Used to determine which factory should be used to generate the action.
         */
        type: string;

        /**
         * The conditions which must pass for this action to be added to its queue at the time the queue is built.
         */
        addConditions: IConditional;

        /**
         * The conditions which must pass for this action to be executed. If they are not met, it is skipped.
         */
        executeConditions: IConditional;

        /**
         * The action sequencer which is handling this action on some higher level. Some actions use this 
         * reference to signal that the sequencer should perform operations as a result of the action.
         */
        sequencer?: IActionSequencer;

        /**
         * If true, represents that complex parsing should be performed on the action config before it is parsed.
         */
        doComplexParsing?: boolean;
    }
}