/// <reference path="../updateTransformOnMessage/updateTransformOnMessage.ts" />

module Zen {

    /**
     * When triggered by the receipt of any of the configured messages will cause the object's
     * owning game object to update it's transform to the transform settings provided as the message parcel.
     * The owning game object must be a ParticleEmitterComponent
     * This behavior is useful when configured to listen for a bone update message from a [SpineAnimationComponentEx].
     * It is then useful for having a ParticleEmitterComponent position itself over a spine bone.
     * 
     */
    export class UpdateEmitterTransformOnMessageBehavior extends UpdateTransformOnMessageBehavior {

        private _particleEmitter: ParticleEmitterComponent;

        /**
         * Returns a new instance of this class.
         * @param config {TriggerOnMessageBehaviorConfig}
         */
        public constructor( config: UpdateEmitterTransformOnMessageConfig ) {
            super( config as UpdateTransformOnMessageConfig );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            this._particleEmitter = undefined;

            super.destroy();
        }

        /**
         * Called before the first update of this object.
         */
        public preupdate() {
            super.preupdate();

            if ( !( this.owner instanceof ParticleEmitterComponent ) ) {
                throw new Error( "UpdateEmitterTransformOnMessageBehavior must be attached to a ParticalEmitterComponent" );
            }

            this._particleEmitter = this.owner as ParticleEmitterComponent;
        }

        /**
         * Overrides the TriggerOnMessageBehavior's trigger method.
         * @param userData AlphaTransform
         */
        public trigger( userData: AlphaTransform ): void {

            // It's possible that this will be triggered before preupdate is called and particle emitter could be undefined
            if ( this._particleEmitter === undefined ) {
                return;
            }

            let pos = userData.position;

            // Spine's bone rotation is stored in the x axis
            // Convert radians to degrees
            let rot = userData.rotation.x * 180 / Math.PI;

            this._particleEmitter.updateSpawnPosition( pos.x, pos.y );
            this._particleEmitter.rotate( rot );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new UpdateEmitterTransformOnMessageBehavior( this._config as UpdateEmitterTransformOnMessageConfig );
        }
    }
}
