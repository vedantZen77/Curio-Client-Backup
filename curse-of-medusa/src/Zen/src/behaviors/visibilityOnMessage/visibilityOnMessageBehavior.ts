module Zen {
    /**
     * Sets the visibility of the entity this behavior is attached when the message(s) specified in
     * its config are received.
     */
    export class VisibilityOnMessageBehavior extends BaseBehavior {

        private _owner: GameEntity;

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
        public constructor( config: VisibilityOnMessageBehaviorConfig ) {
            super( config );
            if ( config.messages ) {
                this.messages = config.messages.slice();
            }
            if ( config.visibility !== undefined ) {
                this.visibility = Boolean( config.visibility );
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
        public initialize( owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            if ( !( this.owner instanceof GameEntity ) ) {
                throw new Error( `VisibilityOnMessageBehavior (${this.name}) must be attached to a GameEntity.` );
            }

            let count: number = this.messages.length;
            for ( let i = 0; i < count; i++ ) {
                this.subscribe( this.messages[i], this.onMessage.bind( this ) );
            }

            this._owner = ( ( owner as any ) as GameEntity );

        }

        /**
         * Triggers the behavior of this component. (sets the visibility of this object's owner)
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger(): void {
            this._owner.isVisible = this.visibility;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new VisibilityOnMessageBehavior( this._config as VisibilityOnMessageBehaviorConfig );
        }

        /**
         * Listens for messages to trigger the behavior when certain messages are received.
         * @param message The received message.
         */
        private onMessage( message: IMessage ): boolean {

            if ( this.messages.indexOf( message.code ) > -1 ) {
                this.trigger();
                return true;
            }
            return false;

        }
    }
}