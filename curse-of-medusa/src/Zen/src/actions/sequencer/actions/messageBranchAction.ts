module Zen {

    /**
     * A MessageBranchAction relies on an {@link IActionSequencer} and allows for the sequencer to hold and then jump between branches
     * in response to a message. A message is posted when the action is executed then it awaits for codes (configured as keys in its
     * branches dictionary) to trigger a jump to the mapped branch, after which it completes.
     * 
     * None of the actual action management or branching logic is done here, it just notifies its linked sequencer which branch it
     * determined to jump to and lets the sequencer handle the actual action sequencing.
     */
    export class MessageBranchAction extends YieldingAction {

        private _sequencer: IActionSequencer;

        /** 
         * A mapping of message codes to wait for to the branch which that code should trigger a jump to.
         */
        private _branches: Dictionary<string>;

        /**
         * The message which should be posted when the action executes. May not exist.
         */
        private _executeMessage: IMessagePackage;

        /**
         * Stands up a new message branch action.
         * @param sequencer The sequencer which will be branches based on the message branch result.
         * @param branches A branch mapping which determines the branches to jump between based on received messages.
         * @param executeMessage Optional. The message to post when the message branch executes.
         */
        public constructor( sequencer: IActionSequencer, branches: Dictionary<string>, executeMessage?: IMessagePackage ) {
            super();
            if ( sequencer === undefined ) {
                throw new Error( "MessageBranchAction for branches " + branches + " failed to instantiate because its sequencer reference " +
                    "is undefined. Action sequencers should insert references themselves into their action's configs." );
            }

            this._sequencer = sequencer;
            this._branches = branches;
            this._executeMessage = executeMessage;
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): MessageBranchAction {
            return new MessageBranchAction( jsonConfiguration.sequencer, jsonConfiguration.branches, new MessagePackage( jsonConfiguration.executeMessage ) );
        }

        /**
         * Executes this action, posting the executeMessage. This action completes when receiving one of the branch message codes 
         * (the keys in our branches dictionary).
         */
        public execute(): void {
            for ( const messageCode of Object.keys( this._branches ) ) {
                this.subscribe( messageCode, this.onBranchMessage.bind( this ) );
            }
            Message.postPackage( this._executeMessage );
        }

        /**
         * The callback for when one of the message branch codes is received, indicating that the branch should complete.
         * @param message The received message which triggered the branch.
         */
        private onBranchMessage( message: IMessage ): boolean {
            this._sequencer.onBranch( this._branches[message.code] );
            this.unregisterAllSubscriptions();
            return true;
        }
    }

    ActionManager.registerFactory( MessageBranchAction.fromJson, "messageBranch" );
}