/// <reference path="../../yieldingAction.ts" />

module Zen {

    /**
     * An action which causes its owning sequencer to branch to one branch or another based on the result of a conditional evaluation.
     */
    export class ConditionalBranchAction extends YieldingAction {

        private _sequencer: IActionSequencer;

        /**
         * The conditions to evaluate to determine branching when the action is executed.
         */
        public conditions: Conditional;

        /**
         * The branch to go to if the condition passes.
         */
        public passBranch: string;

        /**
         * The branch to go to if the condition fails.
         */
        public failBranch: string;

        /**
         * Stands up a new ConditionBranchAction.
         * @param conditions The conditions to evaluate to determine branching when the action is executed.
         * @param passBranch The branch to go to if the condition passes.
         * @param failBranch The branch to go to if the condition fails.
         * @param sequencer The sequencer which should perform the branching as a result of the evaluated condition.
         */
        public constructor( conditions: IConditional, passBranch: string, failBranch: string, sequencer: IActionSequencer ) {
            super();
            this.conditions = new Conditional( conditions );
            this.passBranch = passBranch;
            this.failBranch = failBranch;

            if ( sequencer === undefined ) {
                throw new Error( "ConditionalBranchAction for branches " + passBranch + "/" + failBranch + " failed to instantiate because its " +
                    "sequencer is undefined. Action sequencers should insert references themselves into their action's configs." );
            }
            this._sequencer = sequencer;
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param context The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any ): ConditionalBranchAction {
            return new ConditionalBranchAction( jsonConfiguration.conditions, jsonConfiguration.passBranch, jsonConfiguration.failBranch,
                jsonConfiguration.sequencer );
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            this._sequencer.onBranch( this.conditions.evaluate( this._sequencer.contexts ) ? this.passBranch : this.failBranch );
        }
    }

    ActionManager.registerFactory( ConditionalBranchAction.fromJson, "conditionalBranch" );
}