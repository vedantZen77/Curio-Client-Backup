/// <reference path="../../interfaces/messaging/IMessage.ts" />

module Zen {

    /**
     * Message callback
     */
    export type MessageCallback = ( msg: IMessage ) => boolean | void;

    /**
     * Message callback container. This is not exposed, and only used internally by the MessagePublisher class
     */
    interface IMessageCallback {
        /**
         * The callback
         */
        callback: MessageCallback;

        /**
         * The ID
         */
        id: number;
    }

    /**
     * A classless singleton through a namespace for handling subscription based messaging that auto initializes and encapsulates
     * its own special types and can't be instanced with new. The MessagePublisher is completely decoupled from the rest of Zen
     * except that it is embedded within the Zen module and can stand/run on it's own in any TypeScript system where subscription
     * based messages are desired. By combining the MessagePublisher with a custom MessageBroker, other messengers can be used for
     * communicating with Zen game objects and components via a brokers message translation feature.
     *
     * MessagePublisher handles subscription-based messaging. Objects can call MessagePublisher.subscribe passing the message code and
     * a callback for processing that message when a message of that code has been posted using the MessagePublisher.post method.
     * The publisher will then call the callback for the subscribed code, passing the message instance that was posted.
     */
    export class MessagePublisher {

        private static _registrations: Dictionary<IMessageCallback[]> = {};

        private static _doStop: boolean = false;
        private static _nextId: number = 0;

        // when a large number of messages come in, handle sending them every frameMeter frames
        private static _frameMeter: number = 2;
        private static _frameCurrent: number = 1;
        private static _maxPostsPerFrame: number = 200;

        /**
         * Currently-processing message (if any). Useful for external inspection/debugging.
         */
        private static _currentMessage: IMessage = undefined;

        // Keeps a mapping of subscriptionId to associated message code (rather than callback) to facilitate fast removal of a subscription
        private static _subscriptionIdIndex: string[] = [];

        private static _pendingQueue: IMessage[] = [];

        /**
         * Class constructor, which should never be called. Throws an exception.
         */
        private constructor() {
            throw new Error( "MessagePublisher class should not be instantiated, and instead accessed via its static methods." );
        }

        /**
        * Read-only accessor for the message currently being dispatched.
        */
        public static get currentMessage(): IMessage {
            return MessagePublisher._currentMessage;
        }

        /**
         * Destroys the singletons attributes and lists.
         */
        public static destroy() {

            MessagePublisher._registrations = undefined;

            if ( MessagePublisher._pendingQueue !== undefined ) {
                MessagePublisher._pendingQueue.forEach( ( msg: IMessage ) => msg.destroy() );
                MessagePublisher._pendingQueue = undefined;
            }
        }

        /**
         * This function should be called by an object that wishes to subscribe an objects message handler to be called
         * whenever the message code passed as a parameter is posted. This is usually called from the subscriber itself
         * though any object with a reference to a message handler callback can perform the subscription. (Good for centralized
         * message subscribers or brokers using config files to subscribe instantiated members to message postings)
         * @param code a string representing the message code the subscription is for
         * @param callback the message handler function that will be invoked when a message bearing the code is posted
         * @returns the subscription id number of the newly created subscription, or undefined if no subscription takes place
         */
        public static subscribe( code: string, callback: MessageCallback ): number {
            // Do not allow new subscribers if we are stopping
            if ( MessagePublisher._doStop ) {
                return undefined;
            }

            if ( !code || !callback ) {
                throw new Error( "MessagePublisher.subscribe - You must supply a message code and a callback function." );
            }

            if ( MessagePublisher._registrations[code] === undefined ) {
                MessagePublisher._registrations[code] = [];
            }

            const nextId = ++MessagePublisher._nextId;

            MessagePublisher._registrations[code].push( { callback, id: nextId } as IMessageCallback );

            // Record the message code to the id for later access by subscriptionId
            MessagePublisher._subscriptionIdIndex[nextId] = code;

            return nextId;
        }

        /**
         * Removes the message subscription identified by the subscriptionId passed. The callback associated with the passed
         * subscriptionId will no longer be called when the message code is posted by entities. (Usually this is called by the
         * subscribing object as the subscriptionId is returned with the call to MessagePublisher.subscribe)
         * @param subscriptionId The subscription ID to unsubscribe from
         * @returns true if the subscriptionId was found and removed from the messageQueue, false if it was not found or removed
         */
        public static unsubscribe( subscriptionId: number ): boolean {
            let code = MessagePublisher._subscriptionIdIndex[subscriptionId];
            if ( !code || ( code === "" ) ) {
                return false;
            }

            // Remove the IMessageCallback from the messageQueue
            let arr = MessagePublisher._registrations[code];
            if ( !arr ) {
                return false;
            }

            let callbackType: IMessageCallback;
            for ( let i = 0; i < arr.length; i++ ) {
                callbackType = arr[i];
                if ( callbackType.id === subscriptionId ) {
                    // We found the subscription, time to remove it from the indices and maps
                    arr.splice( i, 1 );

                    if ( arr.length < 1 ) {
                        // Remove the queue mapping altogether for this message code as there are no references anymore
                        delete MessagePublisher._registrations[code];
                    }
                    MessagePublisher._subscriptionIdIndex[subscriptionId] = undefined;
                    return true;
                }
            }

            return false;
        }

        /**
         * this is the function called by objects wishing to post a message for processing during the next update
         * @param message The message to post.
         */
        public static post( message: IMessage ): void {
            if ( MessagePublisher._doStop ) {
                return;
            }

            // console.log(
            //   "[MessagePublisher] Enqueue message:",
            //   message?.code,
            //   message
            // );
            MessagePublisher._pendingQueue.push( message );
        }

        /**
         * This is the function called by objects wishing to post a message for processing immediately. Use sparingly.
         * @param message The message to post immediately.
         * @returns A boolean value, indicating if any of the associated message handlers returned a truthy value.
         */
        public static postPriority( message: IMessage ): boolean {
            return MessagePublisher.processMessage( message );
        }

        /**
         * Set the frame meter, used to control flow of messages
         * @param value The value to set the frame meter
         */
        public static setFrameMeter( value: number ): void {
            MessagePublisher._frameMeter = value;
        }

        /**
         * Set the maximum number of posts to be processed per frame
         * @param value The value to set the posts per frame
         */
        public static setMaxPostsPerFrame( value: number ): void {
            MessagePublisher._maxPostsPerFrame = value;
        }

        /**
         * Checks if a message has registrations, and returns TRUE if it does.
         *
         * Used by external tools (such as MessageDebugger) and automation.
         * @param code The message ID to check if it has any registrations
         */
        public static hasRegistrations( code: string ): boolean {
            return Utilities.exists( MessagePublisher._registrations[code] );
        }

        /**
         * Immediately processes the given message, sending it to all registered subscribers without adding it to any queue.
         * @param message The message to process.
         * @returns A boolean value, indicating if any of the associated message handlers returned a truthy value.
         */
        private static processMessage( message: IMessage ): boolean {
            let isProcessed: boolean = false;

            // Mark current message for inspection and log entry
            MessagePublisher._currentMessage = message;
            // console.log("[MessagePublisher] Processing Message:", message);
            // console.log( "[MessagePublisher] Processing message:", message?.code, "parcel:", message?.parcel, "from:", message?.from );

            if ( MessagePublisher._registrations[message.code] === undefined ) {
                ( message as Message ).isElementAvailable = true;
                MessagePublisher._currentMessage = undefined;
                return false;
            }

            let subscribers: IMessageCallback[] = MessagePublisher._registrations[message.code].slice();
            for ( let subscriber of subscribers ) {
                if ( subscriber.callback( message ) ) {
                    isProcessed = true;
                }
            }

            // processing completed. need to mark this message as available for pool return in case
            // it came from a pool
            ( message as Message ).isElementAvailable = true;

            // Clear current message marker
            MessagePublisher._currentMessage = undefined;

            return isProcessed;
        }

        /**
         * Processes messages that are queued for posting. The amount that will be processed is based on the configured
         * max posts per frame, and this method will bail out early if we're not on a posting frame (based on frameMeter).
         */
        private static processPending(): void {
            // Only do this if we have things pending that way lone messages or spurts of messages get processed nearly immediately
            // but after that, we allow messages to pile up for frameMeter frames before being processed
            if ( MessagePublisher._pendingQueue.length < 1 ) {
                return;
            }

            // Basing on 1 ensures frameMeter means "process once every frameMeter frames"
            if ( MessagePublisher._frameCurrent > 1 ) {
                MessagePublisher._frameCurrent--;
                return;
            }

            let currentQueue: IMessage[] = MessagePublisher._pendingQueue.splice( 0, MessagePublisher._maxPostsPerFrame );
            currentQueue.forEach( MessagePublisher.processMessage );
            currentQueue.length = 0;

            MessagePublisher._frameCurrent = MessagePublisher._frameMeter;
        }

        /**
         * Handles the dispatch of pending messages up to the message processing per frame limit
         * (as set by the msgPerFrame variable)
         * @param dt {number} - The delta time in milliseconds since the last frame.
         */
        public static update( dt: number ): void {
            if ( MessagePublisher._doStop ) {
                MessagePublisher.destroy();
                return;
            }

            // Handle the pending messages
            MessagePublisher.processPending();

            // If using the default messagePool, run the cleanup after processing.
            // This will ensure the pool never grows too big.
            Zen.ObjectPoolManager.defaultMessagePool?.garbageCheck();
        }

        /**
         * Think of this _like_ a constructor -- but not. It will be called automatically when the MessagePublisher namespace
         * comes into scope. It sets the MessagePublisher update cycle running. By setting the attribute doStop to
         * true, the MessagePublisher will shut down. Once shut down, it is not designed to start back up. doStop
         * should only be set to true at the close of the application it is a part of.
         */
        public static start() {
            MessagePublisher._doStop = false;
            MessagePublisher._nextId = 0;

            // when a large number of messages come in, handle sending them every frameMeter frames
            MessagePublisher._frameMeter = 3;
            MessagePublisher._frameCurrent = 1;

            // the maximum number of distinct message codes that will be processed per frame
            MessagePublisher._maxPostsPerFrame = 50;

            if ( !MessagePublisher._registrations ) {
                MessagePublisher._registrations = {};
            }

            if ( !MessagePublisher._pendingQueue ) {
                MessagePublisher._pendingQueue = [];
            }
        }

        /**
         * Stops the message system, and destroys any pending messages upon the next animation Frame update.
         * Calling start() again on a subsequent frame will bring messaging up in a startup state.  No previously subscribed
         * messages will work for messaging, it will be like a completely new MessagePublisher (objects will have to resubscribe).
         * Calling start() immediately after stop() on the same update frame will just reset non array attributes, preserving
         * subscription maps and pending message delivery.
         */
        public static stop() {
            MessagePublisher._doStop = true;
        }
    }

    // Automatically call the start function upon javascript evaluation
    MessagePublisher.start();
}
