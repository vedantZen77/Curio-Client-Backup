module Zen {

    /**
     * Sets the visibility of the entity this behavior is attached to when the message(s) specified in its config are received and provide
     * a parcel of type string or number, or a an object parcel with a text property, that evaluates to 0.
     */
    export class HideTextOnZeroBehavior extends Zen.BaseBehavior {

        /**
         * A mapping of message codes to react to.
         */
        public messages: string[] = [];

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: HideTextOnZeroBehaviorConfig ) {
            super( config );
            if ( config.messages ) {
                this.messages = config.messages.slice();
            }
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this.messages = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            for ( let messageCode of this.messages ) {
                this.subscribe( messageCode, this.onMessage.bind( this ) );
            }
        }

        /**
         * Triggers the functionality of this behavior.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            this.owner.isVisible = parseFloat( userData ) !== 0;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new HideTextOnZeroBehavior( this._config as HideTextOnZeroBehaviorConfig );
        }

        /**
         * Listens for messages to trigger the behavior when certain messages are received.
         * @param message The received message.
         */
        private onMessage( message: Zen.IMessage ): boolean {

            if ( this.messages.indexOf( message.code ) > -1 ) {

                // Protect against expected data missing
                let text: string | number;
                switch ( typeof message.parcel ) {
                    case "object":
                        text = message.parcel.text || 0;
                        break;
                    case "string":
                    case "number":
                        text = message.parcel;
                        break;
                    default:
                        text = 0;
                }
                this.trigger( text );
                return true;
            }
            return false;
        }
    }
}