module Zen {

    /**
     * Represents a base for objects which should handle messages.
     */
    export abstract class BaseIdentifiable extends BaseSubscribable implements IIdentifiable, IMessageHandler {

        /**
         * A registry of all instanced Destroyables. Integral to the tagging and the message broadcasting system.
         */
        public static zenIds: NumericDictionary<BaseIdentifiable> = {};

        // The constructor will increment this value before using it as an entity registration index.
        private static _nextIndex = 0;

        private _zenId: number;

        /**
         * Indicates if this object is listening for messages.
         * This should be used by subclasses to filter messages listening.  Is not used here because
         * some messages must never be filtered.  It is stored here to keep the syntax consistent.
         */
        public isListening: boolean = true;

        /**
         * Creates an instance of a BaseDestroyable. Also ensures that the statically available zenIds registry
         * is updated with a reference to this new object instance through the zenId readonly member.
         */
        public constructor() {
            super();

            this._zenId = BaseIdentifiable._nextIndex++;
            BaseIdentifiable.zenIds[this._zenId] = this;
        }

        /**
         * Returns the next unused zenId in the list of zenIds and increments the _nextIndex. 
         * If the current one is in use, it will increment recursively until an unused one is 
         * found and returned.
         */
        public static get nextId(): number {
            if ( !BaseIdentifiable.zenIds[BaseIdentifiable._nextIndex] ) {
                return BaseIdentifiable._nextIndex++;
            } else {

                // This is really a safety net, it shouldn't ever have to do this, but in the wild west of JavaScript, better safe than sorry.
                BaseIdentifiable._nextIndex++;
                return BaseIdentifiable.nextId;
            }
        }

        /**
         * Removes the instance reference from the static zenIds array by settings the reference there to null
         * also sets the zenId to undefined.
         */
        public destroy(): void {
            BaseIdentifiable.zenIds[this._zenId] = undefined;
            this._zenId = undefined;

            super.destroy();
        }

        /**
         * (readonly) the unique id for this object instance. Also an index into the disposable entity registry
         * through the static member zenIds.
         */
        public get zenId(): number {
            return this._zenId;
        }

        /**
         * This is a default message handler it recieves a message but does nothing with it other than to attempt to pass
         * message handling to an "on"+code message handler.  "on"+code message handlers should hold a public "isListening" bool
         * and filter against it as a standard practice.
         * @param message
         * @returns false if the message was not handled at all, otherwise returns the result of the "on"+code message handler
         */
        public onMessage( message: IMessage ): boolean {
            if ( !!( message.code ) ) {

                // See if there's a basic handler for this message.
                const basicHandler = "on" + message.code;

                // Check for the basic handler.
                if ( typeof this[basicHandler] === "function" ) {

                    // Call the automatic handler for this message (if it exists in descendents).
                    // ex: if message posted is "Click" the handler will be onClick( message ).
                    return this[basicHandler]( message );
                } else {

                    // Additionally, some message codes contain class names with colon separators. Support those too.
                    const complexHandler = "on" + message.code.split( ":" ).pop();

                    // Check for the complex handler.
                    if ( typeof this[complexHandler] === "function" ) {

                        // Call the automatic handler for this advanced message code (if it exists in descendents).
                        // ex: if message posted is "AssetManager:AssetLoaded" the handler will be onAssedLoaded( message ).
                        return this[complexHandler]( message );
                    } else {
                        return false;
                    }
                }
            } else {
                return false;
            }
        }

        /**
         * Subscribe this entity to the message codes in the codes parameter. If a handler object is not passed
         * or is undefined, it will be assumed that this.onMessage will be the callback otherwise the onMessage
         * of the handlerObject will be used for handling messages.
         * @param codes an array of message code strings that this object will receive the postings of
         * @param handlerObject the IMessageHandler object to be used as a message handler, default is this object.
         */
        protected registerSubscriptions( codes: string[], handlerObject?: IMessageHandler ): void {
            if ( !handlerObject ) {
                handlerObject = this;
            }
            for ( let code of codes ) {
                this.subscribe( code, handlerObject.onMessage.bind( handlerObject ) );
            }
        }
    }
}