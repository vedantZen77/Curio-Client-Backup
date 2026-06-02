module Zen {

    /**
     * Represents the shape of a single entry in a conditional action groups array.
     */
    interface IConditionalActionGroup {

        /** The conditions which must be met for these acions to be added to the current queue. */
        conditions: Conditional;

        /** Configuration for actions which should be parsed and added if the above conditions pass. */
        actions: IActionConfig[];
    }

    /**
     * An action which conditionally adds a group of actions to the stack of the owning sequencer. They will be added immediately
     * after the currently executing action (this one). This is mainly to allow a small group of actions to be added as a result of
     * the same executeCondition and should not be abused as a replacement of using branches where appropriate.
     * 
     * Only the first condition which passes will cause its actions to be added to the queue, which allows this to
     * also act as an if-else-if-else because further entries are inherently an "else" of previous ones.
     */
    export class IfElseActionGroupsAction extends BaseAction {

        private _sequencer: IActionSequencer;

        /**
         * The individual condition-action groups to be evaluated. If the conditions of the group pass its actions will be added
         * to the queue, then the action will complete.
         */
        private _conditionGroups: IConditionalActionGroup[] = [];

        /**
         * @param conditionGroups An array of objects each conditions conditions to evaluate and the actions to execute if that condition passes.
         * @param sequencer The sequencer which should handle parsing and splicing in the new actions should the condition pass.
         */
        public constructor( conditionGroups: any[], sequencer: IActionSequencer ) {
            super();

            if ( sequencer === undefined ) {
                throw new Error( "IfElseActionGroupsAction with groups " + conditionGroups + " failed to instantiate because its " +
                    "sequencer is undefined. Action sequencers should insert references themselves into their action's configs." );
            }
            this._sequencer = sequencer;

            // Build the proper groups out, parsing conditions for each one if they have any.
            for ( const group of conditionGroups ) {
                const conditions = group.conditions !== undefined ? new Conditional( group.conditions ) : undefined;
                this._conditionGroups.push( {
                    actions: group.actions,
                    conditions,
                } );
            }
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any ): IfElseActionGroupsAction {
            if ( jsonConfiguration.groups !== undefined ) {
                return new IfElseActionGroupsAction( jsonConfiguration.groups, jsonConfiguration.sequencer );
            } else if ( jsonConfiguration.actions !== undefined ) {
                const groups: IConditionalActionGroup[] = [
                    {
                        actions: jsonConfiguration.actions,
                        conditions: jsonConfiguration.conditions,
                    }
                ];
                return new IfElseActionGroupsAction( groups, jsonConfiguration.sequencer );
            }
            return undefined;
        }

        /**
         * Executes this action, evaluating each entry's condition and splicing the actions if the condition passed.
         * This action completes immediately regardless of if any of the conditions pass.
         */
        public execute(): void {
            for ( const group of this._conditionGroups ) {
                if ( group.conditions === undefined || group.conditions.evaluate( this._sequencer.contexts ) ) {
                    this._sequencer.onSplice( group.actions );
                    break;
                }
            }
            this.complete();
        }
    }

    ActionManager.registerFactory( IfElseActionGroupsAction.fromJson, "ifElseActionGroups" );
}