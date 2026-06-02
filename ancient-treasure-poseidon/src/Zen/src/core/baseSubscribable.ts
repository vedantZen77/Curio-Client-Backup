/// <reference path="../singletons/messagePublisher.ts" />

module Zen {

    /**
     * Base subscribable object. Provides methods that allow for an object to easily subscribe to messages
     * via the `subscribe` method. Also internally manages and releases its subscriptions upon destruction 
     * or explicit invokation via the method `unregisterSubscriptions`.
     */
    export abstract class BaseSubscribable implements IDestroyable {

        private _subscriptionIds: Dictionary<number[]>;

        /**
         * Releases resources held by this object and unsubscribes from all subscriptions.
         */
        public destroy(): void {
            this.unregisterAllSubscriptions();
            this._subscriptionIds = undefined;
        }

        /**
         * Subscribe this entity to a message code for processing through a callback when the code is posted.
         * @param code The message code to subscribe to the given callback.
         * @param callback The message callback function to call when the specified message code is received.
         */
        protected subscribe( code: string, callback: MessageCallback ): number {
            if ( StringUtilities.isNullOrEmpty( code ) ) {
                return undefined;
            }

            this._subscriptionIds = this._subscriptionIds ?? {};
            this._subscriptionIds[code] = this._subscriptionIds[code] ?? [];

            const subscriptionId = MessagePublisher.subscribe( code, callback );
            this._subscriptionIds[code].push( subscriptionId );
            return subscriptionId;
        }

        /**
         * Subscribe this entity to a message code for processing through a callback when the code is posted.
         * Automatically unsubscribes after receiving the message and calling the callback "n" times.
         * @param code The message code to subscribe to the given callback.
         * @param n The maximum number of times the callback should be called.  After the message is posted this
         *   many times, with the callback called each time, the message code will be unsubscribed from.
         * @param callback The message callback function to call when the specified message code is received.
         */
        protected subscribeForNextNPosts( code: string, n: number, callback: MessageCallback ): number {
            if ( StringUtilities.isNullOrEmpty( code ) ) {
                return undefined;
            }

            if ( n === undefined ) {

                // If no maximum specified, just do normal subscribe
                return this.subscribe( code, callback );
            }

            if ( n <= 0 ) {

                // If zero or negative maximum, no need to subscribe
                return undefined;
            }

            const callbackWithLimit = ( message: IMessage ) => {
                const returnValue = callback( message );
                --n;
                if ( n === 0 ) {
                    this.unsubscribe( code );
                }
                return returnValue;
            };

            return this.subscribe( code, callbackWithLimit );
        }

        /**
         * Subscribes multiple message codes to the same callback.
         * @param codes The message codes to subscribe to the given callback.
         * @param callback The message callback function to call when any of the specified message codes are received.
         * @returns An array of the subscription IDs resulting from all registered subscriptions.
         */
        protected subscribeAll( codes: string[], callback: MessageCallback ): number[] {
            const subscriptionIds: number[] = [];
            if ( Utilities.exists( codes ) ) {
                for ( const code of codes ) {
                    subscriptionIds.push( this.subscribe( code, callback ) );
                }
            }
            return subscriptionIds;
        }

        /**
         * Unsubscribes ALL subscriptions this object may be holding for a particular message code.
         * @param codes The message code to unsubscribe from.
         * @returns True if the code was unsubscribed from successfully.
         */
        protected unsubscribe( code: string ): boolean {
            if ( StringUtilities.isNullOrEmpty( code ) ) {
                return false;
            }

            const subscriptions = this._subscriptionIds?.[code];

            if ( !Utilities.exists( subscriptions ) ) {
                return false;
            }

            // Track whether any unsubscriptions occurred.
            let successfullyUnsubscribed: boolean = false;

            // Attempt to unsubscribe, storing whether we unsubscribed successfully.
            for ( const subscriptionId of subscriptions ) {
                if ( MessagePublisher.unsubscribe( subscriptionId ) ) {
                    successfullyUnsubscribed = true;
                }
            }

            // We want to wipe out our reference regardless of the message publisher result.
            delete this._subscriptionIds[code];

            return successfullyUnsubscribed;
        }

        /**
         * Unsubscribes multiple message codes.
         * @param codes The message codes to unsubscribe.
         * @returns True if any code was unsubscribed from successfully.
         */
        protected unsubscribeAll( codes: string[] ): boolean {
            let successfullyUnsubscribed: boolean = false;
            if ( Utilities.exists( codes ) ) {
                for ( const code of codes ) {
                    if ( this.unsubscribe( code ) ) {
                        successfullyUnsubscribed = true;
                    }
                }
            }
            return successfullyUnsubscribed;
        }

        /**
         * Unregister this entity to the message codes in the codes parameter.
         * @param codes an array of message code strings that this object will stop receiving the postings of
         */
        protected unregisterSubscriptions( codes: string[] ): void {
            if ( Utilities.exists( codes ) ) {
                for ( const code of codes ) {
                    this.unsubscribe( code );
                }
            }
        }

        /**
         * Unregisters this entity to ALL message codes and their respective handlers.
         */
        protected unregisterAllSubscriptions(): void {
            if ( Utilities.exists( this._subscriptionIds ) ) {
                this.unregisterSubscriptions( Object.keys( this._subscriptionIds ) );
            }
        }
    }
}