module Zen {

    /**
     * An action which skips the rest of its sequencer's current action queue.
     */
    export class SkipAllQueuesAction extends BaseAction {

        private _sequencer: IActionSequencer;

        /**
         * @param sequencer The sequencer whose current queue should be skipped.
         */
        public constructor( sequencer: IActionSequencer ) {
            super();
            if ( sequencer === undefined ) {
                throw new Error( "SkipAllQueuesAction failed to instantiate because its sequencer reference is undefined. Action sequencers " +
                    "should insert references themselves into their action's configs." );
            }
            this._sequencer = sequencer;
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any ): SkipAllQueuesAction {
            return new SkipAllQueuesAction( jsonConfiguration.sequencer );
        }

        /**
         * Executes this action, evaluating the condition and splicing the actions if the condition passed.
         * This action completes immediately regardless of if the condition passes..
         */
        public execute(): void {
            this._sequencer.onSkipAll();
        }
    }

    ActionManager.registerFactory( SkipAllQueuesAction.fromJson, "skipAllQueues" );
}