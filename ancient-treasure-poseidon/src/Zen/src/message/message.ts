/// <reference path="../dataTypes/messageType.ts" />
module Zen {

    /**
     * A message -- like an addressed envelope with a note and possible parcel
     * messages have a from, a possible to, a note (the message code) and a parcel, the data.
     * Messages can be transmitted, depending upon the Message method called, as an immediate
     * mode message, or an update mode message.
     * Immediate mode messages are handled immediately and contact the recipient(s) message handler
     * during at the time the call is made to the immediate mode Message methods:
     * messageNamed, messageTagged, messageID and Broadcast. Update mode messages are messages sent via 
     * the Message post method and delivered to subscribers. Message.post is the method used by implementations
     * of ISender through the send() method defined in them.
     */
    export class Message implements IMessage, Resources.IObjectPoolElement, IMessageSender {

        // _live is for the purpose of keeping a message alive (in which case it must be cleared and released manually) after processing
        private _live: boolean = false;

        /**
         * The index into the static array of destroyable entity references.
         */
        public readonly zenId: number;

        // IMessage attributes

        /**
         * Reference to an IMessageHandler instance intended as a recipient of the message
         */
        public to: IMessageHandler;
        /**
         * Reference to the sender of the message
         */
        public from: any;

        /**
         * The message code: a system, game or user defined string.
         */
        public code: string;

        /**
         * The type of message this is.
         */
        public type: MessageType;

        /**
         * The extra data send along with this message. May not exist.
         */
        public parcel: any;

        // IObjectPool attributes
        /**
         * boolean attribute managed by an object pool when the instanced message is a member of an object pool.
         * true if the message has been initialized 
         */
        public isElementInitialized: boolean;

        /**
         * boolean attribute managed by an object pool when the instanced message is a member of an object pool.
         * true is the message is available for use by an object pool spawn methods. (i.e. if it can be passed by reference to
         * an object requesting a "new" message.)
         */
        public isElementAvailable: boolean;

        /**
         * Spawn will return a fresh instance of Message. If the optional pool parameter is supplied
         * a fresh Message instance will be returned from the object pool. If no pool parameter is supplied
         * and there is no default message pool a call to new Message() will be returned otherwise the game
         * configured defaultMessagePool will be used.
         * @param pool optional reference to an ObjectPool<Message> containing pre-instantiated Message objects
         */
        public static spawn( pool?: Resources.ObjectPool<Message> ): Message {
            if ( !pool ) {
                if ( !Zen.ObjectPoolManager.defaultMessagePool ) {
                    return new Message();
                } else {
                    pool = Zen.ObjectPoolManager.defaultMessagePool;
                }
            }
            return pool.spawn();
        }

        /**
         * Posts a message that will be received by any objects subscribed to the message code. This is an update 
         * mode message that is processed in its own message loop geared to coincide with the browser animation frame
         * update. Posted messages will be processed in the order in which they are posted.
         * @param code The message code that objects may be subscribed to.
         * @param parcel Optional. Data object as context for the message being sent.
         * @param from Optional. Object reference of the sender of the message.
         * @param pool Optional. ObjectPool<Message> to use for internal message creation.
         */
        public static post( code: string, parcel?: any, from?: any, pool?: Resources.ObjectPool<Message> ): void {
            let newMessage = Message.spawn( pool );
            newMessage.to = undefined;
            newMessage.code = code;
            newMessage.parcel = parcel;
            newMessage.from = from;
            newMessage.type = Zen.MessageType.SUBSCRIPTION;
            MessagePublisher.post( newMessage );
        }

        /**
         * Posts a message that will be received by any objects subscribed to the message code, but processed it immediately
         * instead of as part of the engine update loop. Use sparingly.
         * @param code The message code that objects may be subscribed to.
         * @param parcel Optional. Data object as context for the message being sent.
         * @param from Optional. Object reference of the sender of the message.
         * @param pool Optional. ObjectPool<Message> to use for internal message creation.
         * @returns A boolean value, indicating if any of the associated message handlers returned a truthy value.
         */
        public static postPriority( code: string, parcel?: any, from?: any, pool?: Resources.ObjectPool<Message> ): boolean {
            let newMessage = Message.spawn( pool );
            newMessage.to = undefined;
            newMessage.code = code;
            newMessage.parcel = parcel;
            newMessage.from = from;
            newMessage.type = Zen.MessageType.SUBSCRIPTION;
            return MessagePublisher.postPriority( newMessage );
        }

        /**
         * Posts all given messages, which will be received by any objects subscribed to the message code.
         * Processed on the next available update in the order in which they are posted.
         * @param codes The message codes that objects may be subscribed to.
         * @param parcel Optional. Data object as context for the messages being sent. All will be sent with the same parcel.
         * @param from Optional. Object reference of the sender of the message.
         * @param pool Optional. ObjectPool<Message> to use for internal message creation.
         */
        public static postAll( codes: string[], parcel?: any, from?: any, pool?: Resources.ObjectPool<Message> ): void {

            // Leave if no codes were given.
            if ( !Utilities.existsAny( codes ) ) {
                return;
            }

            // Post all messages
            for ( const code of codes ) {
                this.post( code, parcel, from, pool );
            }
        }

        /**
         * Posts all given messages, which will be received by any objects subscribed to the message code.
         * Processed immediately.
         * @param codes The message codes that objects may be subscribed to.
         * @param parcel Optional. Data object as context for the messages being sent. All will be sent with the same parcel.
         * @param from Optional. Object reference of the sender of the message.
         * @param pool Optional. ObjectPool<Message> to use for internal message creation.
         */
        public static postAllPriority( codes: string[], parcel?: any, from?: any, pool?: Resources.ObjectPool<Message> ): void {

            // Leave if no codes were given.
            if ( !Utilities.existsAny( codes ) ) {
                return;
            }

            // Post all messages
            for ( const code of codes ) {
                this.postPriority( code, parcel, from, pool );
            }
        }

        /**
         * Processes a message package: an object defining a message drawn from configuration.
         * @param messagePackage The package which will be processed.
         * @param defaultParcel The parcel to set on the package if it doesn't have one.
         * @param from Optional. The object from which this message is being sent.
         * @param pool Optional. The pool to pull the new processed message from.
         */
        public static postPackage(
            messagePackage: IMessagePackage, defaultParcel?: any, context?: any, from?: any, pool?: Resources.ObjectPool<Message>
        ): void {
            if ( !Utilities.exists( messagePackage ) || messagePackage.code === null ) {
                return;
            }

            const newMessage = Message.spawn( pool );
            newMessage.to = undefined;
            newMessage.from = from;
            newMessage.type = Zen.MessageType.SUBSCRIPTION;

            // Handle complex string parsing if configured in the message package.
            if ( messagePackage.doComplexParsing ) {
                newMessage.code = StringUtilities.parseComplexString( messagePackage.code, context );

                if ( ObjectUtilities.isObject( messagePackage.parcel ) ) {
                    newMessage.parcel = Utilities.clone( messagePackage.parcel ?? defaultParcel );
                    ObjectUtilities.replaceComplexStrings( newMessage.parcel, context );
                } else if ( typeof messagePackage.parcel === "string" ) {
                    newMessage.parcel = StringUtilities.parseComplexString( messagePackage.parcel, context );
                } else {
                    newMessage.parcel = messagePackage.parcel ?? defaultParcel;
                }

            } else {
                newMessage.code = messagePackage.code;
                newMessage.parcel = messagePackage.parcel ?? defaultParcel;
            }

            MessagePublisher[messagePackage.postType]( newMessage );
        }

        /**
         * Convenience method to process an array of message packages.
         * @param messagePackages The packages which will be processed.
         * @param defaultParcel The parcel to set on each package if they don't have one set.
         * @param context (Optional) The context to perform complex string replacement from if the package has complex parsing enabled.
         * @param from (Optional) The object from which this message is being sent.
         * @param pool (Optional) The pool to pull the new processed message from.
         */
        public static postPackages(
            messagePackages: IMessagePackage[], defaultParcel?: any, context?: any, from?: any, pool?: Resources.ObjectPool<Message>
        ): void {
            if ( !Utilities.exists( messagePackages ) ) {
                return;
            }

            for ( const messagePackage of messagePackages ) {
                Zen.Message.postPackage( messagePackage, defaultParcel, context, from, pool );
            }
        }

        /**
         * Constructs a new Message instance. Ordinarily Message.spawn() or Message.spawn(pool) should be used to get a new 
         * Message instance reference.
         */
        public constructor() {
            // TODO: handle any construction stuff that should occur when a Message comes into being through the 'new' keyword
            // nothing to do at this point.
        }

        /**
         * Publishes the message through the MessagePublisher
         */
        public send(): boolean {
            if ( !this.code || this.code === "" || this.code === " " ) {
                zenDiagnostics.error( "Message::send() - attempt to publish a message with a missing or improper code" );
                return false;
            }
            MessagePublisher.post( this );
            return true;
        }

        /**
         * resets the message to a cleared state. This method does not set the IObjectPool attributes.
         * Those attributes will be adjusted by a pool if a pool is used.
         */
        public reset() {
            this.to = undefined;
            this.from = undefined;
            this.code = undefined;
            this.type = undefined;
            this.parcel = undefined;
            this.isElementInitialized = false;
            this.isElementAvailable = false;
        }

        /**
         * Resets the message (clears it) and marks it so that it can be recycled if it was part of an object pool
         */
        public destroy(): void {
            this.reset();
        }
    }
}
