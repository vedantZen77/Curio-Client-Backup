module Zen {
    /**
     * Sets the text of the entity this behavior is attached to the message parcel when the message(s) specified in
     * its config are received.
     */
    export class SetTextOnMessageBehavior extends Zen.BaseBehavior {

        /**
         * A mapping of message codes to react to.
         */
        public messages: string[] = [];

        /**
         * the visibility setting that the object this behavior is attached should be set to when any of the 
         * messages are posted.
         * Default: true
         */
        public visibility: boolean = true;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SetTextOnMessageBehaviorConfig ) {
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

            if ( !( this.owner instanceof BaseTextComponent ) && !( this.owner instanceof Zen.UILabel ) ) {
                throw new Error( `SetTextOnMessageBehavior (${this.name}) must be attached to a SystemTextComponent, BitmapTextComponent or UILabel.` );
            }

            let count: number = this.messages.length;
            for ( let i = 0; i < count; i++ ) {
                this.subscribe( this.messages[i], this.onMessage.bind( this ) );
            }
        }

        /**
         * Triggers the behavior of this component. (sets the visibility of this object's owner)
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            if ( this.owner instanceof Zen.UILabel ) {
                this.owner.text = String( userData );
            } else {

                // If not a UILabel, it must be a text component, as assured in initialize.
                // Therefore, this cast is safe.
                ( this.owner as ITextComponent ).text = String( userData );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new SetTextOnMessageBehavior( this._config as SetTextOnMessageBehaviorConfig );
        }

        /**
         * Listens for messages to trigger the behavior when certain messages are received.
         * @param message The received message.
         */
        private onMessage( message: Zen.IMessage ): boolean {

            if ( this.messages.indexOf( message.code ) > -1 ) {
                this.trigger( message.parcel );
                return true;
            }
            return false;

        }
    }
}