/// <reference path="../triggerOnMessage/triggerOnMessageBehavior.ts" />

module Zen {

    /**
     * Destroys the owning game object on message.
     */
    export class DestroyOnMessageBehavior extends TriggerOnMessageBehavior {

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DestroyOnMessageBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            if ( this.owningGameObject ) {
                this.owningGameObject.isVisible = false;

                let parent = this.owningGameObject.getParent();
                if ( parent ) {
                    parent.removeChild( this.owningGameObject, true );
                } else {
                    this.owningGameObject.unload();
                }
                this.owningGameObject.destroy();
            }

            this.unregisterAllSubscriptions();
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new DestroyOnMessageBehavior( this._config as TriggerOnMessageBehaviorConfig );
        }
    }
}