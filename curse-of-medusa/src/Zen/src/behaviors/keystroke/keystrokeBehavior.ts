module Zen {
    /**
     * Behavior to handle keystrokes, and relay messages accordingly
     */
    export class KeystrokeBehavior extends BaseBehavior {

        /**
         * The behavior's configuration
         */
        protected _config: KeystrokeBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: KeystrokeBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );

            if ( Utilities.exists( this._config.onDownMessages ) || Utilities.exists( this._config.onDownMessagesOnFailure ) ) {
                this.subscribe( SystemMessage.KEY_DOWN, this.onKeyDownMessage.bind( this ) );
            }
            if ( Utilities.exists( this._config.onUpMessages ) || Utilities.exists( this._config.onUpMessagesOnFailure ) ) {
                this.subscribe( SystemMessage.KEY_UP, this.onKeyUpMessage.bind( this ) );
            }
            if ( Utilities.exists( this._config.onPressMessages ) || Utilities.exists( this._config.onPressMessagesOnFailure ) ) {
                this.subscribe( SystemMessage.KEY_PRESS, this.onKeyPressMessage.bind( this ) );
            }
        }

        /**
         * Triggers the behavior of this component.
         * 
         * This will emulate the KEY_PRESS event whenever triggered, most likely without checking if the
         * keystroke is in the list or not (since there's probably no KeyboardEvent available).
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            this.handleKeystrokeMessage( userData, this._config.onPressMessages, this._config.onPressMessagesOnFailure );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new KeystrokeBehavior( this._config );
        }

        /**
         * Checks if a keystroke is in the list, then sends the message if it is.
         * 
         * NOTE: Keyboard messages are always sent as "priority" messages.
         * @param event The KeyboardEvent that triggered the action
         * @param messageList The list of messages to send
         */
        private handleKeystrokeMessage( event: KeyboardEvent, messageList: MessagePackage[], messageListOnFailure: MessagePackage[] ): boolean {

            // If this isn't a keyboard event, we can't parse it.
            if ( !( event instanceof KeyboardEvent ) ) {
                return false;
            }

            // Determine if the trigger conditions pass.
            const conditionsPass = this._config.triggerConditions?.evaluate( event ) ?? true;

            // Determine the message list to post.
            const messageListToPost = conditionsPass ? messageList : messageListOnFailure;

            // If we don't have messages to post, bail.
            if ( !Utilities.existsAny( messageListToPost ) ) {
                return false;
            }

            // Check if we handle this key.
            let isMatch: boolean = false;
            for ( let code of this._config.keystrokes ) {
                if ( ( event.keyCode === code ) || ( event.key === code ) ) {
                    isMatch = true;
                    break;
                }
            }

            if ( isMatch ) {
                Message.postPackages( messageListToPost, event );
                return true;
            } else {
                return false;
            }
        }

        /**
         * Listens for KEY_DOWN messages to trigger the behavior when certain messages are received.
         * @param message The received message.
         */
        private onKeyDownMessage( message: IMessage ): boolean {
            return this.handleKeystrokeMessage( message.parcel, this._config.onDownMessages, this._config.onDownMessagesOnFailure );
        }

        /**
         * Listens for KEY_UP messages to trigger the behavior when certain messages are received.
         * @param message The received message.
         */
        private onKeyUpMessage( message: IMessage ): boolean {
            return this.handleKeystrokeMessage( message.parcel, this._config.onUpMessages, this._config.onUpMessagesOnFailure );
        }

        /**
         * Listens for KEY_PRESS messages to trigger the behavior when certain messages are received.
         * @param message The received message.
         */
        private onKeyPressMessage( message: IMessage ): boolean {
            return this.handleKeystrokeMessage( message.parcel, this._config.onPressMessages, this._config.onPressMessagesOnFailure );
        }
    }
}