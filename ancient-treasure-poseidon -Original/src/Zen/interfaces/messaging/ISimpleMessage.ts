module Zen {

    /**
     * Represents a simple message with just a code and parcel which can be sent with Zen.MessagePublisher.Post.
     */
    export interface ISimpleMessage {

        /**
         * The message code to send.
         */
        code: string;

        /**
         * Optional. The parcel to send with the message.
         */
        parcel?: any;

        /**
         * Optional. Whether or not this message should be posted with priority.
         */
        isPriority?: boolean;
    }
}