/// <reference path="spineSecondaryAssetConfig.ts" />

module Zen {
    /**
     * Represents the configuration of a spine animation component.
     */
    export class SpineAnimationComponentConfig extends BaseComponentConfig {
        /**
         * The name of the asset used by this configuration.
         */
        public assetName: string;

        /**
         * The secondary asset(s) used by this component.
         * NOTE: Assumes top to bottom load order.
         */
        public secondaryAssets: SpineSecondaryAssetConfig[];

        /**
         * The animation group, used directly from JSON.
         */
        public animationGroup: object;

        /**
         * The animation identifier. This prioritizes animations on the spine asset, but if none exist with the
         * configured name it will check the configured animationSequences for one with animationId as its name and
         * automatically run that animation sequence instead.
         */
        public animationId: string;

        /**
         * The ID for an animation sequence. If play is called with no animation sequence ID specified, this sequence ID will be used.
         */
        public animationSequenceId: string;

        /**
         * Indicates whether this animation should loop.
         */
        public loop: boolean;

        /**
         * Indicates if this animation should begin playing automatically.
         */
        public autoPlay: boolean = true;

        /**
         * The skin of this animation.
         */
        public skin: string;

        /**
         * The playback time scale factor of the animation. Normal speed is a value of 1 (default)
         */
        public timeScale: number = 1;

        /**
         * An optional array of animation sequences which can be triggered to play through the playAnimationSequence( sequenceName ) method.
         */
        public animationSequences: ISpineAnimationSequence[];

        /**
         * An optional array of animation aliases which associate animations to messages and/or a bag of animations to one name.
         */
        public animationAliases: ISpineAnimationAlias[];

        /**
         * An optional array of blend targets
         */
        public blendTargets: ISpineBlendTargets[] = [];

        /**
         * Sets visibility to true on play.
         */
        public setVisibleOnPlay: boolean = false;

        /**
         * The messages which reset the internal spine animator to its default poses and clear tracks.
         */
        public resetMessages: string[] = [];

        /**
         * When true, after a reset triggered by resetMessages, the component will play the default animation
         * (animationId) on track 0 so the spine returns to its base state instead of staying cleared.
         */
        public restoreAnimationAfterReset: boolean = false;

        /**
         * Messages to change skins, and the specified skin to be applied.
         * This will be passed for conditional evaluation via {@link Zen.ObjectUtilities.replaceComplexStrings}
         * which allows the skin to be specified in the parcel
         */
        public skinChangeMessages: Dictionary<string>;

        /**
         * Populates the values of this configuration from those provided by the given JSON object.
         * @param jsonConfiguration The JSON configuration to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( !Utilities.exists( jsonConfiguration.assetName ) ) {
                throw new Error( "SpineAnimationComponentConfig requires assetName to be present." );
            } else {
                this.assetName = String( jsonConfiguration.assetName );
            }

            // Warn if the old singular field was used, but add the config to the list anyway.
            if ( jsonConfiguration.secondaryAsset !== undefined ) {
                zenDiagnostics.warn( "SpineAnimationComponentConfig::populateFromJson - secondaryAsset field used in " + this.name +
                    " is deprecated. Use secondaryAssets collection." );

                let parsedConfig = new SpineSecondaryAssetConfig();
                parsedConfig.populateFromJson( jsonConfiguration.secondaryAsset );
                this.secondaryAssets = [parsedConfig];
            }

            if ( Utilities.existsAny( jsonConfiguration.secondaryAssets ) ) {
                this.secondaryAssets = [];
                for ( const config of jsonConfiguration.secondaryAssets ) {
                    let parsedConfig = new SpineSecondaryAssetConfig();
                    parsedConfig.populateFromJson( config );
                    this.secondaryAssets.push( parsedConfig );
                }
            }

            if ( jsonConfiguration.animationGroup !== undefined ) {
                this.animationGroup = jsonConfiguration.animationGroup as object;
            }

            if ( jsonConfiguration.animationId !== undefined ) {
                this.animationId = String( jsonConfiguration.animationId );
            }

            if ( jsonConfiguration.loop !== undefined ) {
                this.loop = Boolean( jsonConfiguration.loop );
            }

            if ( jsonConfiguration.autoPlay !== undefined ) {
                this.autoPlay = Boolean( jsonConfiguration.autoPlay );
            }

            if ( jsonConfiguration.skin !== undefined ) {
                this.skin = String( jsonConfiguration.skin );
            }

            if ( jsonConfiguration.timeScale !== undefined ) {
                this.timeScale = jsonConfiguration.timeScale as number;
            }

            if ( jsonConfiguration.animationSequences !== undefined ) {

                // Allow animation sequences to be configured as a JSON object by parsing them into an array.
                if ( ObjectUtilities.isObject( jsonConfiguration.animationSequences ) ) {
                    this.animationSequences = [];

                    // When configured in this way, the sequence configs are indexed by the sequence name.
                    for ( const sequenceName of Object.keys( jsonConfiguration.animationSequences ) ) {
                        this.animationSequences.push( {
                            name: sequenceName,
                            ...jsonConfiguration.animationSequences[sequenceName]
                        } );
                    }
                } else {

                    // Assume otherwise that the config is an array of valid animation sequence configs.
                    this.animationSequences = jsonConfiguration.animationSequences as ISpineAnimationSequence[];
                }

                // For any sequences which don't have doComplexParsing explicitly configured,
                // default it to true if they appear to contain any replacement tokens.
                for ( const sequenceConfig of this.animationSequences ) {
                    if ( !Utilities.exists( sequenceConfig.doComplexParsing ) && ObjectUtilities.searchForString( sequenceConfig, "${" ) ) {
                        sequenceConfig.doComplexParsing = true;
                    }
                }
            }

            if ( jsonConfiguration.animationAliases !== undefined ) {
                this.animationAliases = jsonConfiguration.animationAliases as ISpineAnimationAlias[];

                // For any aliases which don't have doComplexParsing explicitly configured,
                // default it to true if they appear to contain any replacement tokens.
                for ( const aliasConfig of this.animationAliases ) {
                    if ( !Utilities.exists( aliasConfig.doComplexParsing ) && ObjectUtilities.searchForString( aliasConfig, "${" ) ) {
                        aliasConfig.doComplexParsing = true;
                    }

                    if ( !Utilities.exists( aliasConfig.allowRepeats ) ) {
                        aliasConfig.allowRepeats = false;
                    }
                }
            }

            if ( jsonConfiguration.blendTargets !== undefined ) {
                this.blendTargets = jsonConfiguration.blendTargets as ISpineBlendTargets[];
            }

            if ( jsonConfiguration.animationSequenceId !== undefined ) {
                this.animationSequenceId = jsonConfiguration.animationSequenceId;
            }

            if ( jsonConfiguration.setVisibleOnPlay !== undefined ) {
                this.setVisibleOnPlay = Boolean( jsonConfiguration.setVisibleOnPlay );
            }

            if ( jsonConfiguration.resetMessages !== undefined ) {
                this.resetMessages = jsonConfiguration.resetMessages;
            }

            if ( jsonConfiguration.restoreAnimationAfterReset !== undefined ) {
                this.restoreAnimationAfterReset = Boolean( jsonConfiguration.restoreAnimationAfterReset );
            }

            if ( jsonConfiguration.skinChangeMessages !== undefined ) {
                this.skinChangeMessages = jsonConfiguration.skinChangeMessages;
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( SpineAnimationComponentConfig, SpineAnimationComponent, "spineAnimation" ) );
}