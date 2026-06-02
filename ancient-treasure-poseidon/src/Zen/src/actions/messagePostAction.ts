module Zen {

    /**
     * An action which posts messages. The action is immediately completed upon execution.
     */
    export class MessagePostAction extends BaseAction {

        private _messagesToPost: MessagePackage[] = [];
        private _sequencer: IActionSequencer;
        private _skipComplexStringReplacementOnParcel: boolean;

        /**
         * @param codes The message codes to send.
         * @param parcel (Optional) The parcel to send with the message.
         * @param isPriority (Optional) Indicates if the message is sent priority (instantly). Default: false.
         * @param sequencer (Optional) The sequencer to use for complex string replacement
         * @param skipComplexStringReplacementOnParcel (Optional) If true, complex string replacement is skipped on just the parcel. Default: false.
         */
        public constructor( codes: string | string[], parcel?: any, isPriority: boolean = false, sequencer?: IActionSequencer,
            skipComplexStringReplacementOnParcel?: boolean ) {
            super();
            codes = ArrayUtilities.wrapAsArray( codes );
            for ( const code of codes ) {
                this._messagesToPost.push( new MessagePackage( {
                    code,
                    parcel,
                    postType: isPriority ? MessagePostType.POST_PRIORITY : MessagePostType.POST,
                } ) );
            }
            this._sequencer = sequencer;
            this._skipComplexStringReplacementOnParcel = skipComplexStringReplacementOnParcel;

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
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): MessagePostAction {
            let codes: string[];
            if ( jsonConfiguration.codes !== undefined ) {
                codes = ArrayUtilities.wrapAsArray( jsonConfiguration.codes );
            } else if ( jsonConfiguration.code !== undefined ) {
                codes = ArrayUtilities.wrapAsArray( jsonConfiguration.code );
            } else {
                throw new Error( "MessageListenAction::fromJson() received config with no 'codes' or 'code' field." );
            }
            const isPriority = jsonConfiguration.postType === MessagePostType.POST_PRIORITY;
            return new MessagePostAction( codes, jsonConfiguration.parcel, isPriority,
                jsonConfiguration.sequencer, jsonConfiguration.skipComplexStringReplacementOnParcel );
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            for ( const messagePackage of this._messagesToPost ) {

                const replacementContext = this._sequencer !== undefined ? this._sequencer.contexts : {};
                if ( this._skipComplexStringReplacementOnParcel ) {

                    // Some parcels may contain circular references, which cause an infinite loop within complex
                    // string replacement.  If the flag is set, skip complex string replacement on just the parcel.
                    // This issue was first noticed when using a SpineAnimationComponent as a parcel.
                    const parcel = messagePackage.parcel;
                    messagePackage.parcel = undefined;
                    ObjectUtilities.replaceComplexStrings( messagePackage, replacementContext );
                    messagePackage.parcel = parcel;
                } else {
                    ObjectUtilities.replaceComplexStrings( messagePackage, replacementContext );
                }
                Zen.Message.postPackage( messagePackage );
            }
            this.complete();
        }
    }

    ActionManager.registerFactory( MessagePostAction.fromJson, "messagePost" );
}