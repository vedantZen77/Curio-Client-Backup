module Zen {

    /**
     * An action which performs modifications on the contexts (permanent, temporary, or both) of a referenced action sequencer.
     * Sequencers store data contexts which are used for string replacements aod condition evaluation while the queue processes,
     * so this action can be used to perform modifications on those context fields (or set values for new fields)
     */
    export class ModifyContextAction extends BaseAction {

        /**
         * The sequencer whose context(s) should be modified by this context.
         */
        protected _sequencer: IActionSequencer;

        /**
         * The modifications which should be applied to the sequencer's permanent context.
         */
        protected _permanentContextModifications: Dictionary<any>;

        /**
         * The modifications which should be applied to the sequencer's temporary context.
         */
        protected _temporaryContextModifications: Dictionary<any>;

        /**
         * Stands up a new ModifyContextActions which will modify the contexts of the referenced sequencer when executed.
         * Both the permanent and temporary modification objects are optional but at least one must be provided.
         * @param sequencer The sequencer whose contexts should be modified.
         * @param permanentContextModifications Optional. The modifications to apply to the sequencer's permanent context.
         * @param temporaryContextModifications Optional. The modifications to apply to the sequencer's temporary context.
         */
        public constructor( sequencer: IActionSequencer, permanentContextModifications?: Dictionary<any>, temporaryContextModifications?: Dictionary<any> ) {
            super();
            this._sequencer = sequencer;
            this._permanentContextModifications = ObjectUtilities.clone( permanentContextModifications );
            this._temporaryContextModifications = ObjectUtilities.clone( temporaryContextModifications );

            // Ensure at least one of the two context modification options was set and that the sequencer is defined.
            if ( permanentContextModifications === undefined && temporaryContextModifications === undefined ) {
                // tslint:disable-next-line
                throw new Error( `ModifyContextAction created for sequencer ${ sequencer } with both permanent and temporary context modifications undefined.` );
            } else if ( sequencer === undefined ) {
                throw new Error( "ModifyContextAction failed to instantiate because its sequencer reference is undefined. Action sequencers " +
                    "should insert references themselves into their action's configs." );
            }
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): ModifyContextAction {
            return new ModifyContextAction( jsonConfiguration.sequencer, jsonConfiguration.permanent, jsonConfiguration.temporary );
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {

            // Performing string replacements then merge the temporary context into the current temp one.
            if ( this._temporaryContextModifications !== undefined ) {
                ObjectUtilities.replaceComplexStrings( this._temporaryContextModifications, this._sequencer.contexts );
                ObjectUtilities.deepMerge( this._sequencer.contexts.temporary, this._temporaryContextModifications, false, true );
            }

            // Do the same replacement for the permanent context.
            if ( this._permanentContextModifications !== undefined ) {
                ObjectUtilities.replaceComplexStrings( this._permanentContextModifications, this._sequencer.contexts );
                ObjectUtilities.deepMerge( this._sequencer.contexts.permanent, this._permanentContextModifications, false, true );
            }

            this.complete();
        }
    }

    ActionManager.registerFactory( ModifyContextAction.fromJson, "modifyContext" );
}