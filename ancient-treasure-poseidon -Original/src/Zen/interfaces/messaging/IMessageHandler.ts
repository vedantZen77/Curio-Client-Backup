module Zen {

    /**
     * Represents an interface for handling messages.
     */
    export interface IMessageHandler {

        /**
         * If this is false, incoming messages directed through onMessage will not be processed.
         * default is true.
         */
        isListening: boolean;

        /**
         * For subscription based messages using the Message.post mechanism, the incoming messages will be directed
         * to onMessage for handling. 
         * NOTE: "on"+code message handlers should hold an isListening bool
         * and filter against it as a standard practice.
         * Other messaging protocols may also us the onMessage handler for message processing.
         */
        onMessage( msg: IMessage ): boolean;
    }
}