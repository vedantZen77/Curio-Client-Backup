module Zen {

    /**
     * A behavior that listens for configured messages.
     */
    export class MessageListenBehavior extends Zen.BaseBehavior implements IMessageHandler {

        private _triggeredBehaviors: string[] = [];

        /**
         * The message code to be listened for.
         */
        public code: string;

        /**
         * is this is false, incoming messages directed through onMessage will not be processed.
         * default is true.
         */
        public isListening: boolean = true;

        /**
         * The collection of behaviors which have been linked to this one by name.
         */
        public linkedTriggerBehaviors: IBehavior[] = [];

        /**
         * User-defined data to be passed along to triggered behaviors.
         */
        public userData: any;

        /**
         * Creates a new message listen behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MessageListenBehaviorConfig ) {
            super( config );

            this.code = config.code;
            if ( this.code === undefined || this.code === "" ) {
                throw new Error( "MessageListenBehavior requires 'code' to be defined." );
            }

            if ( config.triggeredBehaviors === undefined ) {
                throw new Error( "MessageListenBehavior requires that property 'triggeredBehaviors' be defined in its configuration." );
            }
            this._triggeredBehaviors = config.triggeredBehaviors.slice();

            this.subscribe( this.code, this.onMessage.bind( this ) );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._triggeredBehaviors.length = 0;
        }

        /**
         * Message handler.
         * @param msg Message instance
         */
        public onMessage( msg: IMessage ): boolean {
            if ( msg.code === this.code ) {
                for ( let b of this.linkedTriggerBehaviors ) {
                    b.trigger( this.userData );
                }
                return true;
            }

            return false;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( owner, components, behaviors );

            // Link triggered behaviors. Make sure to set the component to the same as this instance's component.
            for ( let t in this._triggeredBehaviors ) {
                if ( this._triggeredBehaviors.hasOwnProperty( t ) ) {
                    zenDiagnostics.warn( "Behavior '" + this._triggeredBehaviors[t] + "' added." );
                    if ( behaviors[this._triggeredBehaviors[t]] === undefined ) {
                        throw new Error( "Behavior '" + this._triggeredBehaviors[t] + "' failed to link because it does not exist." );
                    }
                    let behavior = behaviors[this._triggeredBehaviors[t]].clone();
                    behavior.owner = this.owner;
                    this.linkedTriggerBehaviors.push( behavior );
                }
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new MessageListenBehavior( this._config as MessageListenBehaviorConfig );
        }
    }
}