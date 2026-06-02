/// <reference path="../triggerOnMessage/triggerOnMessageBehavior.ts" />

module Zen {

    /**
     * Destroys a list of behaviors on message.
     */
    export class DestroyBehaviorOnMessageBehavior extends TriggerOnMessageBehavior {

        /**
         * List of behaviors to destroy when message is received
         */
        protected _behaviorNames: string[] = [];

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DestroyBehaviorOnMessageBehaviorConfig ) {
            super( config );

            for ( let name of config.behaviorNames ) {
                this._behaviorNames.push( name );
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            if ( this.owningGameObject === undefined || this.owningGameObject.behaviors === undefined ) {
                return;
            }

            for ( let searchName of this._behaviorNames ) {

                // Store length because we are removing objects and length will change during iteration
                let i = this.owningGameObject.behaviors.length;

                while ( i-- ) {
                    if ( this.owningGameObject.behaviors[i].name === searchName ) {
                        this.owningGameObject.behaviors.slice( i, 1 );
                        break;
                    }
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new DestroyBehaviorOnMessageBehavior( this._config as DestroyBehaviorOnMessageBehaviorConfig );
        }
    }
}