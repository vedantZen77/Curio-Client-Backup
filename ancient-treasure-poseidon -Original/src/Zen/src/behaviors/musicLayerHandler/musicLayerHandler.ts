module Zen {

    /**
     * Class to handle management of various music layers. Tiers are grouped by tierProfile that has a set of trigger conditions.
     * Each tier inside a profile has it's own conditional to decide what triggers.
     * Base tiers can remove that conditional so they always go while that profile is selected.
     * This behavior expects at least one profile and tier to be applicable at all times!!! In the future this may change
     */
    export class MusicLayerHandler extends Zen.TriggerOnMessageBehavior {

        // This is in seconds
        private static readonly PENDING_TIER_READY_WAIT_TIME: number = .25;
        private _audioSource: Zen.AudioSourceComponent;
        private _isUpdatePaused: boolean = false;

        /**
         * The current 0 based tier index
         */
        protected _currentTierLevel: number;

        /**
         * Information about the current tier
         */
        protected _currentTier: MusicLayerTier;

        /**
         * The current tier profile
         */
        protected _currentTierProfile: MusicTierProfile;

        /**
         * Information about the pending layer
         */
        protected _pendingLayerTrigger: MusicLayerTier;

        /**
         * The 0 based index of the pending tier
         */
        protected _pendingTier: number;

        /**
         * The delay until a pending layer will come in, after asset load
         */
        protected _pendingTierDelay: number;

        /**
         * How long to wait until fading the layers out
         */
        protected _fadeWait: number = null;

        /**
         * The last tier profile of the currently playing music
         */
        protected _lastTierProfile: MusicTierProfile;

        /**
         * The pending tier profile of the currently playing music
         */
        protected _pendingTierProfile: MusicTierProfile;

        /**
         * Casted config
         */
        protected _config: MusicLayerHandlerConfig;

        /**
         * The fully intialized tiers based off configuration
         */
        protected _tiers: Dictionary<MusicLayerTier> = {};

        /**
         * The various "profiles" tiers are grouped into based.
         * on common trigger conditons before tier specific conditions.
         * I.E GameState
         */
        protected _tierProfiles: MusicTierProfile[] = [];

        /**
         * Have the clips been started yet
         */
        protected _areClipsStarted: boolean = false;

        /**
         * Set TRUE once the audio system is available and the tiers can be setup properly.
         */
        protected _areTiersSetup: boolean = false;

        /**
         * Creates a new instance of this behavior using the provided configuration
         * @param config The configuration to be used for this component
         */
        public constructor( config: MusicLayerHandlerConfig ) {
            super( config );
        }

        /**
         * Performs initialization on this behavior.  Validates attachment to a proper owner.
         * @param owner The entity this behavior is attached to
         * @param components The collection of components to link from
         * @param behaviors The collection of behaviors to link from
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            if ( !( owner instanceof Zen.AudioSourceComponent ) ) {
                throw new Zen.InvalidAttachmentError( this, Zen.AudioSourceComponent );
            } else {
                // cast as unkown to avoid warning, this is verified as an audio source above
                this._audioSource = this.owner as unknown as Zen.AudioSourceComponent;
            }
        }

        /**
         * Performs initialization and linking routines on this behavior before the first frame update.
         */
        public preupdate(): void {
            if ( AudioSystem.isReady ) {
                this.setupTiers();
            } else {

                // The audio system isn't ready, so listen for when it is.
                this.subscribe( AudioSystem.MESSAGES.AudioSystemReady, this.onAudioSystemReady.bind( this ) );
            }

            // Begin listening for timer messages right away, even if the timer isn't handled
            // yet because the audio system is still pending
            this.registerTimerControlMessages();
        }

        /**
         * Releases resources held by this behavior
         */
        public destroy(): void {
            this._config = undefined;
            this._tierProfiles = this._pendingTierProfile = this._currentTierProfile = undefined;
            this._tiers = this._currentTier = this._pendingLayerTrigger = undefined;

            super.destroy();
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration
         */
        public clone(): Zen.IBehavior {
            return new MusicLayerHandler( this._config );
        }

        /**
         * Triggers the behavior of this component
         * @param userData (OPTIONAL) The user data which can be passed along with the trigger event.  See the definition of IMusicLayerHandlerUserData
         */
        public trigger( userData?: IMusicLayerHandlerUserData ): void {

            // TODO This is a short-term protection in case audioConfig.json were to be deferred (low risk).
            // If deferred then this functionality current requires the music layer triggering messages to
            // occur after the audio system is ready, as the behavior is not storing the proper state to
            // apply as soon as the audio system is ready (the music layer handler DOES store the proper
            // state before assets are available to apply as soon as they load)
            if ( !this._areTiersSetup ) {
                return;
            }

            const tierProfile = this.getNewTierProfileInformation( userData?.tierProfileOverideIndex, userData?.context );

            // if we haven't started the layers, then execute the start sounds to prep and change to the initial tier.
            // otherwise figure out if there is a tier change
            let newTierInfo: IGetNewTierReturnInformation;
            if ( this._currentTierLevel === undefined && this._pendingTier === undefined ) {
                this._pendingLayerTrigger = this._tiers[tierProfile.tierNames[0]];
                this._pendingTierProfile = tierProfile;
                this._pendingTier = 0;
                this._pendingTierDelay = MusicLayerHandler.PENDING_TIER_READY_WAIT_TIME;
            } else {
                newTierInfo = this.getNewTierInformation( tierProfile.tierNames, userData?.customTierTriggerConditional, userData?.context );
                const profileTransitioned = ( !this._config.sustainThroughTransitions && tierProfile !== this._currentTierProfile );

                if ( userData?.forceUpdate ) {
                    this.triggerTier( newTierInfo.tierLevel, newTierInfo.tier, tierProfile );
                } else if ( newTierInfo.tierLevel > this._currentTierLevel || profileTransitioned &&
                    ( this._pendingTierProfile === undefined || this._pendingTierProfile !== this._currentTierProfile ) ) {
                    this.triggerTier( newTierInfo.tierLevel, newTierInfo.tier, tierProfile );
                } else if ( !profileTransitioned && !isNaN( newTierInfo.tier.fadeTime ) && this._currentTier ) {

                    // If the new tier triggered has a fade time (it isn't a "base" layer), then this may qualify for
                    // a time extension.

                    // If it's the same tier or that isn't a requirement...
                    if ( ( this._currentTierLevel === newTierInfo.tierLevel ) || !this._config.refreshCurrentTierOnlyOnSameTierTrigger ) {

                        // Refresh the fade time to be whatever the current playing tier's fade time is.
                        this._fadeWait = this._currentTier.fadeTime;
                    }
                }
            }

            // If the time is paused, treat this as a time extension.
            if ( newTierInfo && this._isUpdatePaused && this._fadeWait !== null && this._currentTier ) {
                this._fadeWait = this._currentTier.fadeTime;
            }
        }

        /**
         * Update loop
         * @param deltaTime time in MS since last frame
         */
        public update( deltaTime: number ): void {
            super.update( deltaTime );

            if ( !this._areTiersSetup ) {
                return;
            }

            if ( this._pendingLayerTrigger ) {
                let isReady: boolean = this.areSoundsReadyToPlay();
                if ( isReady ) {
                    this._pendingTierDelay -= deltaTime;

                    if ( this._pendingTierDelay <= 0 ) {
                        this.triggerTier( this._pendingTier, this._pendingLayerTrigger, this._pendingTierProfile );
                        this.clearPendingTierInfo();
                    }
                }
            }

            if ( !this._isUpdatePaused && Zen.Utilities.exists( this._fadeWait ) ) {
                this._fadeWait -= deltaTime;

                // Step down a tier when done fading.
                if ( this._fadeWait <= 0 ) {

                    // Jump down by 1 tier if fadeByTier is true, otherwise jump straight to tier 0.
                    const newTier: number = ( this._config.fadeByTier ? Math.max( this._currentTierLevel - 1, 0 ) : 0 );
                    const tierInfo = this._tiers[this._currentTierProfile.tierNames[newTier]];
                    this.triggerTier( newTier, tierInfo, this._currentTierProfile );
                }
            }
        }

        /**
         * Initialize the tiers from config once the audio system is available.
         */
        protected setupTiers(): void {

            this._areTiersSetup = true;

            // Setup Tier Profiles
            for ( const profileConfig of this._config.tierProfiles ) {
                const profile = new MusicTierProfile( profileConfig.triggerConditions, profileConfig.triggeredTiers );
                this._tierProfiles.push( profile );
            }

            // Setup Tiers
            for ( const tierName in this._config.tiers ) {
                if ( !this._config.tiers.hasOwnProperty( tierName ) ) { continue; }
                this._tiers[tierName] = new MusicLayerTier( tierName, this._config.tiers[tierName], this._config );
            }
        }

        /**
         * Clear out data about a pending tier
         */
        protected clearPendingTierInfo(): void {
            this._pendingLayerTrigger = undefined;
            this._pendingTierProfile = undefined;
            this._pendingTier = undefined;
            this._pendingTierDelay = undefined;
        }

        /**
         * Triggers a specific tier
         * @param tierIndex the 0 based tier to be triggered
         * @param tier information about the tier
         * @param tierProfile the current tier profile to use
         */
        protected triggerTier( tierIndex: number, tier: MusicLayerTier, tierProfile: MusicTierProfile ): void {

            if ( this.areSoundsReadyToPlay() ) {

                // if the clips have not been started up, do it
                if ( !this._areClipsStarted ) {
                    this.startAllClipsMuted();
                }
                const previousTier = this._currentTier;
                const previousTierLevel = this._currentTierLevel;
                this._currentTierLevel = tierIndex;
                this._currentTier = tier;
                this._lastTierProfile = this._currentTierProfile;
                this._currentTierProfile = tierProfile;

                // Loop through known play clips and play them as well as make an easy table to ref what was played.
                // Then go through the list of all clips and call the stop actions to any that were not adjusted for this.
                const playedList: any = {};

                for ( const clipName of tier.clips ) {
                    playedList[clipName] = true;
                    this._audioSource.executeAction( tier.actions[clipName][MusicLayerActionTypes.FADE_IN] );
                }

                if ( previousTier ) {
                    for ( const clipName of previousTier.clips ) {
                        if ( playedList[clipName] !== true ) {
                            this._audioSource.executeAction( previousTier.actions[clipName][MusicLayerActionTypes.FADE_OUT] );

                            Zen.Message.post( MusicLayerMessage.ON_TIER_OUTRO_MESSAGE, previousTierLevel );
                            Zen.Message.post( MusicLayerMessage.ON_TIER_OUTRO_MESSAGE_PREFIX + previousTierLevel );
                            Zen.Message.post( MusicLayerMessage.ON_TIER_OUTRO_MESSAGE_PREFIX + previousTier.name );
                        }
                    }
                }

                // Use the difference between the previous and new tier fade times if fadeByTier is true.
                // Otherwise just use the new tier's fade time directly.
                this._fadeWait = ( this._config.fadeByTier ) ? this.getFadeByTierDuration( previousTierLevel, tier ) : tier.fadeTime;

                Zen.Message.post( MusicLayerMessage.ON_TIER_TRIGGERED_MESSAGE, this._currentTierLevel );
                Zen.Message.post( MusicLayerMessage.ON_TIER_TRIGGERED_MESSAGE_PREFIX + this._currentTierLevel );
                Zen.Message.post( MusicLayerMessage.ON_TIER_TRIGGERED_MESSAGE_PREFIX + this._currentTier.name );
            } else {
                this._pendingTierProfile = tierProfile;
                this._pendingLayerTrigger = tier;
                this._pendingTier = tierIndex;
            }
        }

        /**
         * Are ALL the assets for this handler ready to play?
         * @param soundArray names of audio actions to check
         */
        protected areSoundsReadyToPlay(): boolean {
            const checkedClips: any = {};

            for ( const tierName in this._tiers ) {
                if ( !this._tiers.hasOwnProperty( tierName ) ) { continue; }
                const tier = this._tiers[tierName];

                for ( const clipName of tier.clips ) {
                    if ( checkedClips[clipName] === true ) { continue; }
                    if ( !Zen.AudioSystem.isActionReadyToPlay( tier.actions[clipName][MusicLayerActionTypes.START] ) ) {
                        return false;
                    }
                    checkedClips[clipName] = true;
                }
            }
            return true;
        }

        /**
         * Determine the tier index from a win bet multiple
         * @param tierNamesForProfile the list of tier names in this profile
         * @param overrideConditional (Optional) An overide conditional to check for this tier lookup, instead of the conditional on the tier
         * @param overrideConditionalContext (Optional) Additional context to evaluate with conditionals
         */
        protected getNewTierInformation( tierNamesForProfile: string[], overrideConditional?: IConditional,
            overrideConditionalContext?: any ): IGetNewTierReturnInformation {

            for ( let tierLevel: number = tierNamesForProfile.length - 1; tierLevel >= 0; --tierLevel ) {
                const tierName = tierNamesForProfile[tierLevel];
                const tier = this._tiers[tierName];
                const conditional = ( Utilities.exists( overrideConditional ) ) ? overrideConditional : tier.triggerConditional;

                // non existant conditionals are tiers that always go
                if ( conditional?.evaluate( overrideConditionalContext ) ?? true ) {
                    return {
                        tierLevel,
                        tier
                    };
                }
            }
            throw new Error( "MusicLayerHandler could not find a new tier!" );
        }

        /**
         * Returns the tier profile given current game conditions
         * @param tierProfileOverideIndex (Optional) A custom tier profile over ride. Uses the index of the profile in the config collection
         * @param conditionalContext (Optional) Additional context for the coniditional to evaluate
         */
        protected getNewTierProfileInformation( tierProfileOverideIndex?: number, conditionalContext?: any ): MusicTierProfile {
            if ( !isNaN( tierProfileOverideIndex ) ) {
                return this._tierProfiles[tierProfileOverideIndex];
            }

            for ( const profile of this._tierProfiles ) {
                if ( profile.triggerConditional.evaluate( conditionalContext ) ) {
                    return profile;
                }
            }
            throw new Error( "MusicLayerHandler could not find a new tier profile!" );
        }

        private onAudioSystemReady( message: IMessage ): boolean {
            this.unsubscribe( AudioSystem.MESSAGES.AudioSystemReady );
            this.setupTiers();
            return true;
        }

        private registerTimerControlMessages(): void {
            if ( Utilities.exists( this._config.playTimerMessages ) ) {
                this.subscribeAll( this._config.playTimerMessages, this.onPlayTimerMessage.bind( this ) );
            }

            if ( Utilities.exists( this._config.pauseTimerMessages ) ) {
                this.subscribeAll( this._config.pauseTimerMessages, this.onPauseTimerMessage.bind( this ) );
            }
        }

        private onPlayTimerMessage( msg: Zen.IMessage ): boolean {
            return this._isUpdatePaused = false;
        }

        private onPauseTimerMessage( msg: Zen.IMessage ): boolean {
            this._isUpdatePaused = true;
            return true;
        }

        private getFadeByTierDuration( lastTier: number, tierInfo: MusicLayerTier ): number {

            let newTierFadeTime;

            // If the current triggered tier is less than the previous tier, we are falling off.
            // This should calculate the time relative to the tier above it.
            // Otherwise if the current tier is greater than previous, this trigger overrides and uses the absolute.
            // Equal tier calls shouldn't hit this in the current logic. But if changed it should use an absolute time also.
            if ( !isNaN( lastTier ) && this._currentTierLevel < lastTier ) {
                // If this is a hold tier (null value) then just use that, otherwise calculate the relative time.
                if ( Utilities.exists( tierInfo ) ) {
                    const tierProfile = this._currentTierProfile;
                    const nextTier = ( this._currentTierLevel + 1 < tierProfile.tierNames.length ) ?
                        this._tiers[tierProfile.tierNames[this._currentTierLevel + 1]] : undefined;

                    if ( Utilities.exists( tierInfo.fadeTimeAfterDroppingFromHigherTier ) ) {
                        newTierFadeTime = tierInfo.fadeTimeAfterDroppingFromHigherTier;
                    } else if ( Utilities.exists( nextTier ) && Utilities.exists( tierInfo.fadeTime ) ) {
                        newTierFadeTime = tierInfo.fadeTime - nextTier.fadeTime;
                    } else {

                        // If there was a state change or always playing tier this information may not be present,
                        // return whatever the tier's fadeTime was
                        newTierFadeTime = tierInfo.fadeTime;
                    }
                }
            } else {
                newTierFadeTime = tierInfo.fadeTime;
            }

            return newTierFadeTime;
        }

        /**
         * This starts all clips related to this handled on mute. Which means they stay in sync and are all ready for fades
         * Only invoked once!!!!
         */
        private startAllClipsMuted(): void {
            // Go through all tiers and call the start actions of each.
            // There will be some duplicate calls which is ok and handled by the audio engine.
            // This is being allowed to allow for future unseen overrides. We have some duplicate action information, but this is acceptable.
            for ( const tierName in this._tiers ) {
                if ( !this._tiers.hasOwnProperty( tierName ) ) { continue; }
                const tier = this._tiers[tierName];

                for ( const clipName of tier.clips ) {
                    this._audioSource.executeAction( tier.actions[clipName][MusicLayerActionTypes.START] );
                }
            }
            this._areClipsStarted = true;
        }
    }

    /**
     * Describes return information when figuring out if there is a tier change
     */
    export interface IGetNewTierReturnInformation {
        /**
         * The numeric tier level that was calculated
         */
        tierLevel: number;

        /**
         * The information about the tier that was picked
         */
        tier: MusicLayerTier;
    }
}