module Zen {

    /**
     * Interface to message objects that provide addressing to message handlers and references
     * to parcels.
     */
    export interface IMessage<T = any> {

        /**
         * Entity reference that the message is intended.  This field is normally set automatically and behind the scenes by the Messaging system
         */
        to: IMessageHandler;

        /**
         * Entity reference to the instance that sent the message.
         */
        from: any;

        /**
         * A message code string that is normally used to direct another entity to react in a certain way.
         */
        code: string;

        /**
         * The type of message this message is.  It can be a broadcast, direct or subscription message
         */
        type: MessageType;

        /**
         * A parcel is any data or object reference that might be sent with the message to provide detail, context
         * or meaning to the message code.
         */
        parcel: T;

        /**
         * Clears any data associated with this message and sets all attributes to undefined
         */
        destroy(): void;
    }
}