/// <reference path="./complexSpineAnimationComponent.ts" />
module Zen {
    /**
     * Represents the configuration class for ComplexSpineAnimationComponent.
     * Contains all configuration of a normal Spine animation, with the addition of bone messages.
     */
    export class ComplexSpineAnimationComponentConfig extends SpineAnimationComponentConfig {

        /**
         * Mapping of bone names to outgoing messages to send when that bone is updated.
         */
        public boneTransformMessages: Dictionary<string>;

        /**
         * Mapping of bone names to incoming messages which will modify that bone.
         */
        public boneInputMessages: Dictionary<string>;

        /**
         * Flag to indicate if the bones specified in boneInputMessages should automatically transfer to
         * the new component on assetSwap.
         * Defaults to false.
         */
        public applyBoneTransformsOnAssetSwap: boolean = false;

        /**
         * Populates the configuration data passed into this object.
         * @param jsonConfiguration {any}
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.boneTransformMessages ) ) {
                this.boneTransformMessages = jsonConfiguration.boneTransformMessages as Dictionary<string>;
            }

            if ( Utilities.exists( jsonConfiguration.boneInputMessages ) ) {
                this.boneInputMessages = jsonConfiguration.boneInputMessages as Dictionary<string>;
            }

            if ( !Utilities.exists( this.boneTransformMessages ) && !Utilities.exists( this.boneInputMessages ) ) {
                zenDiagnostics.warn( "Complex Spine animation created with no bone messages. Use a normal Spine animation instead." );
            }

            this.retrieveOptionalFields( jsonConfiguration, ["applyBoneTransformsOnAssetSwap"] );
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory(
        new ComponentFactory( ComplexSpineAnimationComponentConfig, ComplexSpineAnimationComponent, "complexSpineAnimation" ) );
}