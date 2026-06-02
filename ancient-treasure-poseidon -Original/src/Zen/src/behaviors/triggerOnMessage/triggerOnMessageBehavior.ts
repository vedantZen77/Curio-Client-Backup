/// <reference path="../baseBehavior.ts" />

module Zen {
    /**
     * Activates (or deactivates depending upon the 'active' value) the entity this behavior is attached when the message(s) specified in
     * its config are received.
     */
    export abstract class TriggerOnMessageBehavior extends BaseBehavior {

        /**
         * The conditions which must pass open received
         */
        protected _triggerConditions: Conditional;

        /**
         * A list of message codes which will attempt to trigger this behavior.
         */
        public messages: string[] = [];

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: TriggerOnMessageBehaviorConfig ) {
            super( config );

            // Make a copy of the array in case a single config was used to configure multiple objects.
            this.messages = config.messages.slice();

            // Trigger conditions are optional, so create them if they only if they were configured.
            if ( Utilities.exists( config.triggerConditions ) ) {
                this._triggerConditions = new Conditional( config.triggerConditions );
            }
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {

            if ( this.messages !== undefined ) {
                this.messages.length = 0;
                this.messages = undefined;
            }

            if ( this._triggerConditions !== undefined ) {
                this._triggerConditions.destroy();
                this._triggerConditions = undefined;
            }

            super.destroy();
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            for ( let message of this.messages ) {
                this.subscribe( message, this.onTriggerMessage.bind( this ) );
            }
        }

        /**
         * Triggers the behavior of this component. (sets the visibility of this object's owner)
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            super.trigger( userData );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public abstract clone(): IBehavior;

        /**
         * Listens for messages to trigger the behavior when certain messages are received.
         * @param message The received message.
         */
        protected onTriggerMessage( message: IMessage ): boolean {

            // Dive early if the conditions were configured and don't pass evaluation. Use the triggering parcel as the context.
            if ( this._triggerConditions !== undefined && !this._triggerConditions.evaluate( message.parcel ) ) {
                return false;
            }

            this.trigger( message.parcel );

            if ( this._config && this._config.destroyAfterTrigger ) {
                if ( this.owner ) {
                    this.owner.removeBehavior( this );
                }
                this.destroy();
            }

            return true;
        }
    }
}