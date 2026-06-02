/// <reference path="../triggerOnMessage/triggerOnMessageBehavior.ts" />

module Zen {

    /**
     * Clears an object pool on configured message
     */
    export class ClearObjectPoolOnMessageBehavior extends TriggerOnMessageBehavior {

        /**
         * Casted config
         */
        protected _config: ClearObjectPoolOnMessageBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ClearObjectPoolOnMessageBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            let pool = this.owningGameObject.level.gameObjectPools[this._config.objectPoolName];

            // Return all previous win objects back to the pool
            while ( this.owningGameObject.children.length > 0 ) {
                pool.returnObject( this.owningGameObject.children[0] );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new ClearObjectPoolOnMessageBehavior( this._config as ClearObjectPoolOnMessageBehaviorConfig );
        }
    }
}