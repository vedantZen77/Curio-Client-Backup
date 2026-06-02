module Zen {

    /**
     * An action which completes when one of any number of messages are received. The code(s) which trigger completion are provided in the constructor.
     * The action can also optionally be provided with an action sequencer and a parcel storage field and it will store the parcel of the message which
     * triggered completion in the specified field of that sequencer's context object.
     */
    export class MessageListenAction extends BaseAction implements Zen.IMessageHandler {

        private _codes: string[];
        private _sequencer: IActionSequencer;
        private _parcelStorageField: string;
        private _receivedCount: number;
        private _waitForAll: boolean;

        /**
         * Indicates if this action is listening. This should always be true.
         */
        public isListening: boolean = true;

        /**
         * Creates a new message listen action. This will complete when any one of the messages posts.
         * @param codes The message codes to listen for, separated by commas.
         * @param waitForAll If true, the action must received all specified messages for it to complete.
         * @param sequencer Optional. A reference to an action sequencer whose context should house the parcel of this action's received message.
         * @param parcelStorageField Optional. The field within the action sequencer's context where the parcel should be stored. Requires sequencer
         * to also be set to do anything and an error will be thrown if this is set without a sequencer.
         */
        public constructor( codes: string[] | string, waitForAll: boolean = false, sequencer?: IActionSequencer, parcelStorageField?: string ) {
            super();
            this._codes = ArrayUtilities.wrapAsArray( codes );
            for ( let i = 0; i < this._codes.length; i++ ) {
                this._codes[i] = StringUtilities.parseComplexString( this._codes[i] );
            }
            this._waitForAll = waitForAll;
            this._sequencer = sequencer;
            this._parcelStorageField = parcelStorageField;

            // Initialize receivedCount for keeping track of progress if waitForAll is enabled.
            if ( this._waitForAll ) {
                this._receivedCount = 0;
            }

            // Ensure they didn't pass a parcel storage field without a valid sequencer.
            if ( !Utilities.exists( sequencer ) && Utilities.exists( parcelStorageField ) ) {
                throw new Error( "MessageListenAction for codes " + this._codes + " was told to store its parcel in the field " + parcelStorageField + "but " +
                    "was not passed a valid action sequencer whose context should house the parcel." );
            }

            // Set debug params
            /* DEBUG_START */
            this.debugParams = codes;
            /* DEBUG_END */
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): MessageListenAction {
            let codes: string[];
            if ( jsonConfiguration.codes !== undefined ) {
                codes = ArrayUtilities.wrapAsArray( jsonConfiguration.codes );
            } else if ( jsonConfiguration.code !== undefined ) {
                codes = ArrayUtilities.wrapAsArray( jsonConfiguration.code );
            } else {
                throw new Error( "MessageListenAction::fromJson() received config with no 'codes' or 'code' field." );
            }
            return new MessageListenAction( codes, jsonConfiguration.waitForAll, jsonConfiguration.sequencer, jsonConfiguration.parcelStorageField );
        }

        /**
         * Executes this action. In this case, the messages are listened for. When any of the messages are received,
         * this action is complete.
         */
        public execute(): void {
            for ( const code of this._codes ) {
                this.subscribe( code, this.onMessage.bind( this ) );
            }
        }

        /**
         * The message handler.
         * @param message The message to be handled.
         */
        public onMessage( message: any ): boolean {

            // Store the triggering message in the owning sequencer's context if one was provided.
            if ( this._sequencer !== undefined && this._parcelStorageField !== undefined ) {
                ObjectUtilities.setDeep( this._sequencer.contexts, this._parcelStorageField, message.parcel );
            }

            // If we're meant to wait for all of the configured messages, ensure we've received them all first.
            if ( this._waitForAll ) {
                ++this._receivedCount;

                // If the received count is the same as the number of codes registered, we're done.
                if ( this._receivedCount >= this._codes.length ) {
                    this.complete();
                    return true;

                    // Othewise only unsubscribe from this one code and hold until more are received.
                } else {
                    this.unsubscribe( message.code );
                    return false;
                }
            } else {
                this.complete();
                return true;
            }
        }
    }

    ActionManager.registerFactory( MessageListenAction.fromJson, "messageListen" );
}