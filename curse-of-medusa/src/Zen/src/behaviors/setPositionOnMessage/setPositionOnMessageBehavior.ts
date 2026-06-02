/// <reference path="../triggerOnMessage/triggerOnMessageBehavior.ts" />

module Zen {

    /**
     * Set position of the owning object on configured message
     */
    export class SetPositionOnMessageBehavior extends TriggerOnMessageBehavior {

        /**
         * Casted config
         */
        protected _config: SetPositionOnMessageBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SetPositionOnMessageBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            this.owningGameObject.transform.position = userData as Zen.Vector3;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new SetPositionOnMessageBehavior( this._config as SetPositionOnMessageBehaviorConfig );
        }
    }
}