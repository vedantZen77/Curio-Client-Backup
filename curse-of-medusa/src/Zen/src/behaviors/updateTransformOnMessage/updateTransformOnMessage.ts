module Zen {

    /**
     * When triggered by the receipt of any of the configured messages will cause the object's
     * owning game object to update it's transform to the transform settings provided as the message parcel.
     * It updates the transform in such a way that the original configured scale setting are incorporated
     * allowing an initial scale setting to be used as a starting scale with updated scale information
     * treating the original owning game object transform value as the normal transform. This allows 
     * scale rotation and position offsets to be applied to the object in configuration. If you wish the game object
     * to be offset from the update transform sent in the message parcel by 15 pixels to the right, set the object's
     * starting transform.position.x = 15. Scale and rotation will be handled this way as well, with updated scale
     * multiplied by the starting scale, and rotation added to original rotation.
     * This behavior is useful when configured to listen for a bone update message from a [SpineAnimationComponentEx].
     * It is then useful for having a gameObject position itself over a spine bone.
     * 
     */
    export class UpdateTransformOnMessageBehavior extends TriggerOnMessageBehavior {

        private _configuredScale: Vector3;
        private _configuredRot: number;
        private _configuredPos: Vector3;

        /**
         * Casted config.
         */
        protected _config: UpdateTransformOnMessageConfig;

        /**
         * Returns a new instance of this class.
         * @param config {TriggerOnMessageBehaviorConfig}
         */
        public constructor( config: UpdateTransformOnMessageConfig ) {
            super( config as TriggerOnMessageBehaviorConfig );
        }

        /**
         * Overrides the TriggerOnMessageBehavior's trigger method.
         * @param userData AlphaTransform
         */
        public trigger( userData: AlphaTransform ): void {
            let pos = userData.position;

            // Spine's bone rotation is stored in the x axis
            let rot = userData.rotation.x;

            let scaleX = userData.scale.x;
            let scaleY = userData.scale.y;

            if ( this._configuredPos !== undefined ) {
                this.owningGameObject.transform.position.x = pos.x + this._configuredPos.x;
                this.owningGameObject.transform.position.y = pos.y + this._configuredPos.y;
                this.owningGameObject.transform.scale.x = scaleX * this._configuredScale.x;
                this.owningGameObject.transform.scale.y = scaleY * this._configuredScale.y;
                this.owningGameObject.transform.rotation.z = rot + this._configuredRot;
            }

            if ( Utilities.exists( userData.alpha ) && this._config.applyAlpha ) {
                this.owningGameObject.alpha = userData.alpha;
            }
        }

        /**
         * Called before the first update of this object.
         * Records the starting (configured) transform values of the owning game object so that
         * they may be factored into the messaged transform later while still respecting the 
         * configured starting scale, rotation and transform used as configured offsets.
         */
        public preupdate() {
            this._configuredScale = this.owningGameObject.transform.scale.clone();
            this._configuredRot = this.owningGameObject.transform.rotation.z;
            this._configuredPos = this.owningGameObject.transform.position.clone();
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new UpdateTransformOnMessageBehavior( this._config as UpdateTransformOnMessageConfig );
        }

        /**
         * Unsubscribes from current messages, and subscribe to the new inputted set of messages
         * @param newMessageCodes New message codes to listen to
         */
        public resetMessageSubscriptions( newMessageCodes: string[] ): void {
            // unsubscribe from the old messages
            for ( let message of this.messages ) {
                this.unsubscribe( message );
            }

            // swap and subscribe to the new messages
            this.messages = newMessageCodes;
            for ( let message of this.messages ) {
                this.subscribe( message, this.onTriggerMessage.bind( this ) );
            }
        }
    }
}