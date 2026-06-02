module Zen {

    /**
     * An action which conditionally adds on group of actions or another to the owning sequencer based on if the conditions
     * passed or failed. They are added immediately upon this action executing and are inserted immediately after this action.
     * 
     * Only the first condition which passes will cause its actions to be added to the queue, which allows this to
     * also act as an if-else-if-else because further entries are inherently an "else" of previous ones.
     */
    export class ConditionalActionGroupsAction extends BaseAction {

        private _sequencer: IActionSequencer;
        private _conditions: Conditional;
        private _passActions: IActionConfig[];
        private _failActions: IActionConfig[];

        /**
         * @param conditions The conditions to evaluate to determine which actions to add.
         * @param passActions The actions to add if the conditions pass.
         * @param failActions The actions to add if the conditions fail.
         * @param sequencer The sequencer which should handle parsing and splicing in the new actions.
         */
        public constructor( conditions: IConditional, passActions: IActionConfig[], failActions: IActionConfig[], sequencer: IActionSequencer ) {
            super();

            if ( sequencer === undefined ) {
                throw new Error( "ConditionalActionGroupsAction with actions " + passActions + ", " + failActions + " failed to instantiate because its " +
                    "sequencer is undefined. Action sequencers should insert references themselves into their action's configs." );
            }

            this._sequencer = sequencer;
            this._passActions = passActions;
            this._failActions = failActions;
            this._conditions = new Conditional( conditions );
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any ): ConditionalActionGroupsAction {
            return new ConditionalActionGroupsAction( jsonConfiguration.conditions, jsonConfiguration.passActions, jsonConfiguration.failActions,
                jsonConfiguration.sequencer );
        }

        /**
         * Executes this action, evaluating each entry's condition and splicing the actions if the condition passed.
         * This action completes immediately regardless of if any of the conditions pass.
         */
        public execute(): void {
            if ( this._conditions.evaluate( this._sequencer.contexts ) ) {
                if ( Utilities.exists( this._passActions ) ) {
                    this._sequencer.onSplice( this._passActions );
                }
            } else if ( Utilities.exists( this._failActions ) ) {
                this._sequencer.onSplice( this._failActions );
            }

            this.complete();
        }
    }

    ActionManager.registerFactory( ConditionalActionGroupsAction.fromJson, "conditionalActionGroups" );
}