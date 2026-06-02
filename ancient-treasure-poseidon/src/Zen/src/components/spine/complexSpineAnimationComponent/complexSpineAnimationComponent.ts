module Zen {

    /**
     * A Spine animation component with the addition of input/output messages tied to specified bones.
     */
    export class ComplexSpineAnimationComponent extends SpineAnimationComponent {

        /** Reuseable message for posting transform. */
        private _postMessage: Message;

        /** Previous transforms for the bones this component is focusing on. */
        private _previousTransforms: Dictionary<AlphaTransform> = {};

        /**
         * Dictionary mapping of bone names to static or dynamically created message codes.
         *   ex. { "MySpineBoneName": "MessageCodeToSend" }
         */
        private _boneTransformMessages: Dictionary<string> = {};

        /** Casted config for this component. */
        protected _config: ComplexSpineAnimationComponentConfig;

        /**
         * Return the transform messages that output for bones
         * @param newBoneDictionary New collection of message to output per bone. key = {BONE_NAME}, val = {OUTPUT_MESSAGE}
         */
        public get boneTransformMessages(): Dictionary<string> {
            return this._boneTransformMessages;
        }

        /**
         * Recreate the transform messages that output for bones
         * @param newBoneDictionary New collection of message to output per bone. key = {BONE_NAME}, val = {OUTPUT_MESSAGE}
         */
        public set boneTransformMessages( newBoneDictionary: Dictionary<string> ) {
            this._boneTransformMessages = newBoneDictionary;
        }

        /**
         * Creates a new instance of a spine animation extended component.
         * @param config The configuration for this component.
         */
        public constructor( config: ComplexSpineAnimationComponentConfig ) {
            super( config );

            this._config = config as ComplexSpineAnimationComponentConfig;

            this._postMessage = new Message();
            this._postMessage.to = undefined;
            this._postMessage.from = this;
            this._postMessage.type = Zen.MessageType.SUBSCRIPTION;

            if ( Utilities.exists( config.boneTransformMessages ) ) {
                for ( let key of Object.keys( config.boneTransformMessages ) ) {
                    this._boneTransformMessages[key] = String( config.boneTransformMessages[key] );
                }
            }
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): ComplexSpineAnimationComponent {
            let clone = new ComplexSpineAnimationComponent( this._config );
            clone.cloneFrom( this );
            return clone;
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {
            super.load();

            if ( !ObjectUtilities.isObjectEmpty( this._config.boneInputMessages ) ) {

                // Get the keys for all the input messages
                let keys = Object.keys( this._config.boneInputMessages );
                for ( const key of keys ) {

                    // Subscribe to each message with the bone name associated
                    this.subscribe( this._config.boneInputMessages[key],
                        ( ( message: IMessage ) => this.onBoneInputMessage( message, key ) ).bind( this ) );
                }
            }
        }

        /**
         * Destructor for this component.
         */
        public destroy(): void {
            this._postMessage = undefined;
            this._previousTransforms = undefined;
            this._boneTransformMessages = undefined;
            super.destroy();
        }

        /**
         * The update handler for this component. It posts messages with a parcel containing the
         * transform data of configured bones.
         * @param dt {number} the delta time
         */
        public update( dt: number ): void {
            super.update( dt );

            // Skip this if inactive, or if we're not using these messages.
            if ( !this.isActive || ObjectUtilities.isObjectEmpty( this._boneTransformMessages ) ) {
                return;
            }

            // Check all the bones to see if they need to send an update.
            let bones: string[] = Object.keys( this._boneTransformMessages );
            for ( let bone of bones ) {

                // Get the current bone transform.
                let attachmentTransform: AlphaTransform = Utilities.clone( this.getAttachmentTransform( bone ) );

                if ( !Utilities.exists( attachmentTransform ) ) {
                    // Skip if the attachment transform was not found for the specified bone
                    Diagnostics.warn( `Attachment transform not found for "${bone}" in "${this.name}"` );
                    continue;
                }

                // The above transform is relative to the placement of the spineAnimationComponent so we need to factor that in.
                attachmentTransform.position.x += this.transform.position.x;
                attachmentTransform.position.y += this.transform.position.y;

                let previousTransform: AlphaTransform = this._previousTransforms[bone];

                // If anything changed, send the update message.
                if ( !attachmentTransform.equals( previousTransform ) ) {
                    this._postMessage.code = this._boneTransformMessages[bone];
                    this._postMessage.parcel = attachmentTransform;
                    MessagePublisher.postPriority( this._postMessage );

                    this._previousTransforms[bone] = Utilities.clone( attachmentTransform );
                }
            }
        }

        /**
         * Swap to the secondary asset
         * Override to allow applying the bone transforms to the new component if the applyBoneTransformsOnAssetSwap flag is set
         */
        protected swapToSecondaryAsset(): void {

            // Create a local interface of only the relevant info from the ISpineBone to be cached
            // tslint:disable-next-line:completed-docs
            interface ICachedBone { position: Vector3; scale: Vector3; rotation: number; }
            let cachedBones: Zen.Dictionary<ICachedBone> = {};

            // cache the bone data for every bone specified in the boneInputMessages
            if ( this._config.applyBoneTransformsOnAssetSwap ) {
                for ( const boneName of Object.keys( this._config.boneInputMessages ?? {} ) ) {
                    let bone: ISpineBone = this.findBone( boneName );

                    if ( !Utilities.exists( bone ) ) {
                        continue;
                    }

                    cachedBones[boneName] = {
                        position: bone.position.clone(),
                        scale: bone.scale.clone(),
                        // Note, for ISpineBone, rotation is a number and not a vector
                        rotation: bone.rotation
                    };
                }
            }

            super.swapToSecondaryAsset();

            // apply the transform data, for any that were saved off
            if ( this._config.applyBoneTransformsOnAssetSwap ) {
                for ( const boneName of Object.keys( cachedBones ) ) {

                    let bone: ISpineBone = this.findBone( boneName );

                    if ( !Utilities.exists( bone ) ) {
                        Zen.Diagnostics.warn( `Bone "${boneName}" specified in boneInputMessages does not exist in new component after swapToSecondaryAsset` );
                        continue;
                    }

                    // Manually clone the bone transform data
                    const cachedBone = cachedBones[boneName];
                    bone.position.copyFrom( cachedBone.position );
                    bone.scale.copyFrom( cachedBone.scale );
                    // Note, for ISpineBone, rotation is a number and not a vector
                    bone.rotation = cachedBone.rotation;
                }
            }
        }

        /**
         * Updates bone with provided transform information.
         * @param message The message received. Expects a transform as the parcel.
         * @param boneName The name of the bone to update.
         */
        private onBoneInputMessage( message: IMessage, boneName: string ): boolean {

            // Verify we got a parcel.
            if ( !Utilities.exists( message.parcel ) || !Utilities.exists( message.parcel.transform ) ) {
                zenDiagnostics.warn( "Bone update message " + message.code + " sent with no transform parcel to animator " + this.name );
                return true;
            }

            // Get the named bone and verify it.
            let bone: ISpineBone = this.findBone( boneName );
            if ( !Utilities.exists( bone ) ) {
                return true;
            }

            // Apply the new transform
            let transform = message.parcel.transform as AlphaTransform;
            if ( Utilities.exists( transform.position ) ) {
                bone.position = transform.position;
            }

            if ( Utilities.exists( transform.rotation ) ) {
                // Convert to Spine counterclockwise degrees.
                bone.rotation = -1 * NumberUtilities.radToDeg( transform.rotation.z );
            }

            if ( Utilities.exists( transform.scale ) ) {
                bone.scale = transform.scale;
            }

            return true;
        }
    }
}