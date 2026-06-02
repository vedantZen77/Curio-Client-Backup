module Zen {

    /**
     * Represents the configuration for an instance of the MessageConverterBehaviorConfig class.
     */
    export class MessageConverterBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * The main message codes which this behavior should listen for. When any are received, another message
         * will be sent out based on the last "message state" entered.
         */
        public inputCodes: string[] = [];

        /** The conditions which must be met for an output message to be sent. */
        public outputConditions: Zen.IEvaluator;

        /**
         * The message states which contain a message and the new code that should be sent out when inputCode
         * is received while that state's code was the last one received.
         */
        public messageStates: IMessageConversionState[];

        /**
         * (optional) If set, the parcel from the message that set the state will be posted,
         * rather than passing along the parcel from the triggering message
         * Defaults to off, which will send the parcel from the triggering message
         */
        public sendStateParcel: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.inputCode ) ) {
                this.inputCodes.push( jsonConfiguration.inputCode );
            }
            if ( Utilities.exists( jsonConfiguration.inputCodes ) ) {
                this.inputCodes.push( ...jsonConfiguration.inputCodes );
            }

            if ( this.inputCodes.length === 0 ) {
                throw new MissingConfigFieldError( this, jsonConfiguration.name, "inputCodes", "This should be an array of message code strings " +
                    "which cause the current messageState's output message to be sent." );
            }

            if ( Utilities.exists( jsonConfiguration.outputConditions ) ) {
                this.outputConditions = new Zen.Conditional( jsonConfiguration.outputConditions );
            }

            if ( Utilities.exists( jsonConfiguration.messageStates ) ) {
                this.messageStates = [];

                // Handle each state individually because there are some flexible configuration options.
                for ( const rawState of jsonConfiguration.messageStates ) {
                    const newState: IMessageConversionState = Utilities.clone( rawState ) as IMessageConversionState;

                    // If the state has an outputMessage or outputMessages, parse them properly as a message package.
                    newState.outputMessages = [];
                    if ( Utilities.exists( rawState.outputMessage ) ) {
                        newState.outputMessages.push( new MessagePackage( rawState.outputMessage, MessagePostType.POST_PRIORITY ) );
                    }
                    if ( Utilities.exists( rawState.outputMessages ) ) {
                        newState.outputMessages.push( ...MessagePackage.fromJsonArray( rawState.outputMessages, MessagePostType.POST_PRIORITY ) );
                    }

                    // States can either define "code": "value": or "codes": ["values"]. If a code is defined, use that wrapped in an array
                    // so the behavior can handle it generically. This is also backwards compatible for when the states only accepted one code.
                    if ( rawState.code !== undefined ) {
                        newState.codes = ArrayUtilities.wrapAsArray( rawState.code );
                    }
                    this.messageStates.push( newState );
                }
            } else {
                throw new MissingConfigFieldError( this, jsonConfiguration.name, "messageStates" );
            }

            this.retrieveOptionalFields( jsonConfiguration, ["sendStateParcel"] );
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( MessageConverterBehaviorConfig, MessageConverterBehavior, "messageConverter" ) );
}