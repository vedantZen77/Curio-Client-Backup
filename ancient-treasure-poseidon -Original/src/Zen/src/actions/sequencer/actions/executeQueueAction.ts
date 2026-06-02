module Zen {

    /**
     * An action which causes its owning sequencer to execute another queue with no conditionals.
     */
    export class ExecuteQueueAction extends YieldingAction {

        private _queue: string;
        private _sequencer: IActionSequencer;

        /**
         * Stands up a new ExecuteQueueAction.
         * @param queue The queue which should be executed.
         * @param sequencer The sequencer which should execute the specified queue.
         */
        public constructor( queue: string, sequencer: IActionSequencer ) {
            super();
            this._queue = queue;

            if ( sequencer === undefined ) {
                throw new Error( "ExecuteQueueAction for queue " + queue + " failed to instantiate because its " +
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
        public static fromJson( jsonConfiguration: any ): ExecuteQueueAction {
            return new ExecuteQueueAction( jsonConfiguration.queue, jsonConfiguration.sequencer );
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            this._sequencer.onBranch( this._queue );
        }
    }

    ActionManager.registerFactory( ExecuteQueueAction.fromJson, "executeQueue" );
}