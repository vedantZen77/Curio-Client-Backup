module Zen {
    /**
     * Activates (or deactivates depending upon the 'active' value) the entity this behavior is attached when the message(s) specified in
     * its config are received.
     */
    export class ActivateOnMessageBehavior extends BaseBehavior {

        private _owner: any;

        /**
         * A mapping of message codes to react to.
         */
        public messages: string[] = [];

        /**
         * the isActive setting that the object this behavior is attached should be set to when any of the 
         * messages are posted.
         * Default: true
         */
        public activate: boolean = true;

        /**
         * the isEnabled setting that the object this behavior is attached should be set to when any of the 
         * messages are posted.
         * Default: true
         */
        public enabled: boolean = true;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ActivateOnMessageBehaviorConfig ) {
            super( config );
            this.messages = config.messages.slice();
            if ( config.activate !== undefined ) {
                this.activate = Boolean( config.activate );
            }
            if ( config.enabled !== undefined ) {
                this.enabled = Boolean( config.enabled );
            }
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this.messages.length = 0;
            this.messages = undefined;
            this._owner = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );

            let count: number = this.messages.length;
            for ( let i = 0; i < count; i++ ) {
                this.subscribe( this.messages[i], this.onMessage.bind( this ) );
            }

            this._owner = owner as any;
        }

        /**
         * Triggers the behavior of this component. (sets the visibility of this object's owner)
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            this._owner.isActive = this.activate;
            this._owner.isEmitting = this.activate;
            this._owner.isEnabled = this.enabled;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new ActivateOnMessageBehavior( this._config as ActivateOnMessageBehaviorConfig );
        }

        /**
         * Listens for messages to trigger the behavior when certain messages are received.
         * @param message The received message.
         */
        private onMessage( message: IMessage ): boolean {

            if ( this.messages.indexOf( message.code ) > -1 ) {
                this.trigger( message.parcel );
                return true;
            }
            return false;

        }
    }
}