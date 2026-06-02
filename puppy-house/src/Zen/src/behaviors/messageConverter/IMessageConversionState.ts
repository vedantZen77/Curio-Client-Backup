module Zen {

    /**
     * Represents a configurable state of a MessageConverterBehavior. Each contains a code to listen for and a message
     * definition representing the message to be sent if the above code was the last one received when triggered.
     */
    export interface IMessageConversionState {

        /**
         * If true, this state is switched to immediately when the behavior loads.
         */
        isDefault?: boolean;

        /**
         * The codes to change to this state.
         */
        codes: string[];

        /**
         * The messages to be sent when triggered while in this state.
         */
        outputMessages: MessagePackage[];

        /**
         * The stored parcel from the message that set the state.
         * If sendStateParcel is enabled in the config of the behavior, this will be sent with the output messages rather than
         * the parcel of the triggering message
         */
        mostRecentStateParcel: any;
    }
}