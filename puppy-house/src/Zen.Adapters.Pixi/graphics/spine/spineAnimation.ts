/// <reference path="spineBone.ts" />
/// <reference types="pixi-spine" />

module Zen {

    /**
     * Creates a spine animation
     */
    export class PixiSpineAnimation extends BaseDisplayObject implements ISpineAnimation {

        private _pixiAnimation: PIXI.spine.Spine;
        private _trackEntry: PIXI.spine.core.TrackEntry;

        // TODO: There is a property in game config that, if needed, can be pulled directly from
        // game configuration. It's as simple as calling the code below from somewhere (the renderer, perhaps?)
        // PixiSpineAnimation.globalAutoUpdate = Engine.game.gameConfig.getConfigSetting<boolean>( "spineGlobalAutoUpdate", false );

        /**
         *  name of asset
         */
        public assetName: string;

        /**
         * The string representing the named animation.
         */
        public animationId: string;

        /**
         * Flag that when true will cause animations to loop when played.
         * Set this to false if you wish an animation to play once when triggered to play.
         */
        public loop: boolean;

        /**
         * Gets the playback time scale of the underlying spine animation
         */
        public get timeScale(): number {
            if ( this._pixiAnimation.state ) {
                // the PIXI spine object's timeScale
                return this._pixiAnimation.state.timeScale;
            }

            // no animation state therefore timeScale has no meaning
            return undefined;
        }

        /**
         * Gets the playback time scale of the underlying spine animation
         */
        public set timeScale( value: number ) {
            if ( this._pixiAnimation.state ) {
                this._pixiAnimation.state.timeScale = value;
            } else {
                zenDiagnostics.error( `(${this.assetName}:${this.name}) Attempt to set the timeScale of an animation with undefined _pixiAnimation.state.` );
            }
        }

        /**
         * Gets the globalAutoUpdate flag for spine objects which determines if the underlying internal object/rendering
         * system handles updating the spine animations.
         */
        public static get globalAutoUpdate(): boolean {
            return PIXI.spine.Spine.globalAutoUpdate;
        }

        /**
         * Sets the autoUpdate flag for all spine objects.
         * This is useful for implementing a pause/resume for all spine animations
         * without having to iterate through spine instances and setting each one in turn.
         */
        public static set globalAutoUpdate( value: boolean ) {
            PIXI.spine.Spine.globalAutoUpdate = value;
        }

        /**
         * Returns a new PixiSpineAnimation.
         * @param asset Asset to be used for making a spine animation (required)
         * @param animationId Animation ID within spine definition to use
         * @param loop Whether the animation is looping or not
         * @param timeScale The playback time scale for the animation Default: 1
         */
        public constructor( asset: Zen.Asset, animationId?: string, loop?: boolean, timeScale: number = 1 ) {

            let pixiAnim = new PIXI.spine.Spine( asset.assetData );
            super( pixiAnim );

            this.assetName = asset.assetId;
            this.animationId = animationId;

            this._pixiAnimation = pixiAnim;

            this.loop = Boolean( loop );
        }

        /**
         * Destroys the animation
         */
        public destroy(): void {
            try {
                this.unloadInternalFilters();
                this._trackEntry = undefined;
                this.clearAllListeners();

                // _pixiAnimation is made in constructor
                if ( this._pixiAnimation !== undefined ) {
                    this._pixiAnimation.destroy( false ); // Can't be true because it cans the entire texture, preventing reuse - DF
                    this._pixiAnimation = undefined;
                }

                super.destroy();
            } catch ( e ) {
                zenDiagnostics.error( `(${this.assetName}:${this.name}) Unhandled exception destroying PixiSpineAnimation ` + e );
            }
        }

        /**
         * Returns true if the animation named in the value of animationName exists in the underlying spine object
         * @param animationName boolean
         */
        public hasAnimation( animationName: string ): boolean {
            return this._pixiAnimation.state.hasAnimation( animationName );
        }

        /**
         * Loads a spine sequence
         * @param key The asset key
         * @param assetData The asset data
         * @returns The asset for the spine sequence
         */
        public static loadSpineSequence( key: string, assetData: any ): Zen.Asset {
            let asset = AssetManager.getAsset( key );
            if ( asset === undefined ) {

                asset = new Zen.Asset( undefined, key, AssetType.SPINE_ANIMATION );
                asset.args = {
                    atlasList: assetData.atlasList
                };

                let atlas = new PIXI.spine.core.TextureAtlas();
                if ( assetData.atlasList ) {
                    for ( let assetId of assetData.atlasList ) {
                        let atlasAsset = AssetManager.getAsset( assetId );
                        if ( ( atlasAsset !== undefined ) && atlasAsset.assetData ) {
                            for ( let name of Object.keys( atlasAsset.assetData ) ) {
                                atlas.addTexture( name, atlasAsset.assetData[name].internalData as PIXI.Texture );
                            }
                        } else {
                            Zen.Diagnostics.error( "Missing Spine atlas : " + key + "/" + assetId );
                        }
                    }
                }

                try {
                    let json = new PIXI.spine.core.SkeletonJson( new PIXI.spine.core.AtlasAttachmentLoader( atlas ) );
                    asset.assetData = json.readSkeletonData( assetData.spineData );
                } catch ( e ) {
                    // Catch the error, so we can append the spine file name to the error message
                    Zen.Diagnostics.error( `reading ${key}: ` + e );
                }
            }
            return asset;
        }

        /**
         *  Returns the anchor of the spine animation
         */
        public get anchor(): Zen.Vector3 {

            return new Zen.Vector3( this._pixiAnimation.pivot.x, this._pixiAnimation.pivot.y, 0 );
        }

        /**
         * Sets the anchor of the spine animation
         * @param value - The anchor of the spine animation
         */
        public set anchor( value: Zen.Vector3 ) {

            this._pixiAnimation.pivot.x = value.x;
            this._pixiAnimation.pivot.y = value.y;
        }

        /**
         *  Returns whether spine animation is auto-updating
         */
        public get autoUpdate(): boolean {

            return this._pixiAnimation.autoUpdate;
        }

        /**
         * Sets whether the spine animation is auto-updating
         * @param value - The spine animation auto-update state
         */
        public set autoUpdate( value: boolean ) {

            this._pixiAnimation.autoUpdate = value;
        }

        /**
         * Gets the current skin
         */
        public get skin(): string {

            if ( this._pixiAnimation.skeleton.skin ) {
                return this._pixiAnimation.skeleton.skin.name;
            }
            return undefined;
        }

        /**
         * Sets the current skin
         */
        public set skin( value: string ) {
            if ( this._pixiAnimation.skeleton ) {
                this._pixiAnimation.skeleton.setSkin( null );
                if ( value ) {
                    this._pixiAnimation.skeleton.setSkinByName( value );
                    // Reset slots to setup pose to clear attachments from previous skin
                    // This ensures only attachments defined in the new skin are visible
                    this._pixiAnimation.skeleton.setSlotsToSetupPose();
                }
            }
        }

        /**
         * Returns the track time for most recent playing track.
         */
        public get trackTime(): number {

            if ( this._trackEntry ) {
                return this._trackEntry.trackTime;
            } else {
                return 0;
            }
        }

        /**
         * Returns the track time for most recent playing track.
         */
        public set trackTime( value: number ) {

            if ( this._trackEntry ) {
                this._trackEntry.trackTime = value;
            } else {
                zenDiagnostics.error( `(${this.assetName}:${this.name}) You can only set the track time of an active animation track` );
            }
        }

        /**
         * Gets the reference to the PIXI object
         */
        public get internalData(): object {

            return this._pixiAnimation;
        }

        /**
         * Gets the state of all tracks on the animator.
         * @returns The array of track entries representing all track states.
         */
        public getTrackEntries(): ITrackEntry[] {
            const trackEntries: ITrackEntry[] = [];
            for ( const trackEntry of this._pixiAnimation.state.tracks ) {

                // Skip cloning null entries.
                if ( !Utilities.exists( trackEntry?.animation ) ) {
                    continue;
                }

                // Generate a new blank track entry.
                const clonedEntry = new PIXI.spine.core.TrackEntry();

                // Clone all fields from the passed entry.
                clonedEntry.trackIndex = trackEntry.trackIndex;
                clonedEntry.animation = new PIXI.spine.core.Animation( trackEntry.animation.name, trackEntry.animation.timelines,
                    trackEntry.animation.duration );
                clonedEntry.loop = trackEntry.loop;
                clonedEntry.holdPrevious = trackEntry.holdPrevious;
                clonedEntry.next = trackEntry.next;
                clonedEntry.mixingFrom = trackEntry.mixingFrom;
                clonedEntry.mixingTo = trackEntry.mixingTo;
                clonedEntry.trackIndex = trackEntry.trackIndex;
                clonedEntry.animationStart = trackEntry.animationStart;
                clonedEntry.animationEnd = trackEntry.animationEnd;
                clonedEntry.animationLast = trackEntry.animationLast;
                clonedEntry.nextAnimationLast = trackEntry.nextAnimationLast;
                clonedEntry.delay = trackEntry.delay;
                clonedEntry.trackTime = trackEntry.trackTime;
                clonedEntry.trackLast = trackEntry.trackLast;
                clonedEntry.nextTrackLast = trackEntry.nextTrackLast;
                clonedEntry.trackEnd = trackEntry.trackEnd;
                clonedEntry.timeScale = trackEntry.timeScale;
                clonedEntry.alpha = trackEntry.alpha;
                clonedEntry.mixTime = trackEntry.mixTime;
                clonedEntry.mixDuration = trackEntry.mixDuration;

                trackEntries.push( clonedEntry as ITrackEntry );
            }
            return trackEntries;
        }

        /**
         * Gets the information from every track sufficient to refresh its current animation.
         * @returns The array of track entries representing all track states.
         */
        public getTrackInfo(): ITrackEntry[] {
            const trackEntries: ITrackEntry[] = [];
            for ( const trackEntry of this._pixiAnimation.state.tracks ) {

                // Skip cloning null entries.
                if ( !Utilities.exists( trackEntry?.animation ) ) {
                    continue;
                }

                // Generate a new blank track entry.
                const clonedEntry: ITrackEntry = {
                    trackIndex: trackEntry.trackIndex,
                    loop: trackEntry.loop,
                    trackTime: trackEntry.trackTime,
                    animation: {
                        name: trackEntry.animation.name,
                        duration: trackEntry.animation.duration
                    },
                    animationStart: trackEntry.animationStart,
                    animationEnd: trackEntry.animationEnd
                };

                trackEntries.push( clonedEntry );
            }
            return trackEntries;
        }

        /**
         * Sets the underlying animator states to the passed in track states.
         * @param tracks The track states to apply to the animator.
         */
        public setTrackEntries( tracks: ITrackEntry[] ): void {
            this._pixiAnimation.state.tracks = ( tracks as PIXI.spine.core.TrackEntry[] );
        }

        /**
         * Resets the internal spine animation, clearing tracks and resetting states.
         */
        public reset(): void {
            if ( !Utilities.exists( this._pixiAnimation ) ) {
                return;
            }

            this.clearAllTracks();
            this.resetPose();
        }

        /**
         * Resets the internal pose data of the spine animation skeleton.
         */
        public resetPose(): void {
            if ( Utilities.exists( this._pixiAnimation ) && Utilities.exists( this._pixiAnimation.skeleton ) ) {
                this._pixiAnimation.skeleton.setToSetupPose();
                this._pixiAnimation.skeleton.setBonesToSetupPose();
            }
        }

        /**
         * Clears all tracks for this animation.
         */
        public clearAllTracks(): void {
            if ( this._pixiAnimation !== undefined &&
                this._pixiAnimation.state !== undefined ) {
                this._pixiAnimation.state.clearTracks();
            }
        }

        /**
         * Clears the specified track for this animation.
         * @param trackId The track to clear.
         */
        public clearTrack( trackId: number ): void {
            if ( this._pixiAnimation !== undefined &&
                this._pixiAnimation.state !== undefined ) {
                this._pixiAnimation.state.clearTrack( trackId );
            }
        }

        /**
         * Maps spine events to the adapter handlers.
         * Spine events handled: event, complete, start, end, dispose and interrupted
         */
        public setEventHandler( handler: ISpineEventHandler ): void {
            this._pixiAnimation.state.addListener( handler );
        }

        /**
         * Plays the given animation using the given parameters.
         * @param animationId (Optional) The name of the animation to play.
         * @param loop (Optional) true to play the animation continuously, false to play it once.
         * @param trackIndex (Optional) The track on which to play the animation. Defaults to 0.
         * @param trackTime (Optional) The time offset within the track to begin playing from.
         */
        public play( animationId?: string, loop?: boolean, trackIndex?: number, trackTime?: number ): ITrackEntry {

            // If the animation object doesn't exist, we're trying to play before it's loaded.
            if ( this._pixiAnimation === undefined ) {
                zenDiagnostics.error( `(${this.assetName}:${this.name}) PixiSpineAnimation::play- attempt made to play an animation with an undefined _pixiAnimation.` );
            }

            // Save the sent anim ID.
            if ( animationId !== undefined ) {
                this.animationId = animationId;
            }

            // Update looping if sent.
            if ( loop !== undefined ) {
                this.loop = loop;
            }

            // Default track to 0.
            trackIndex = trackIndex ?? 0;
            trackTime = trackTime ?? 0;

            // TODO: lastTime is no longer exposed by pixi-spine. DH
            /*if (trackTime <= 0) {
                this._pixiAnimation.state.clearTrack(0);
                this.setToSetupPose();
                this._pixiAnimation.lastTime = 0;
            }*/

            // Attempt to set the animation on the Pixi animation object.
            // Uses a try/catch to catch Pixi's error handling.
            try {
                this._trackEntry = this._pixiAnimation.state.setAnimation( trackIndex, this.animationId, this.loop );
            } catch ( e ) {
                zenDiagnostics.error( `(${this.assetName}:${this.name}) ` + e );
                this._trackEntry = undefined;
            }

            // If the track entry was correctly returned, update the track time.
            if ( this._trackEntry !== undefined ) {
                this._trackEntry.trackTime = trackTime;
            }

            // We update the animation object here to avoid a flicker. Spine bug.
            this._pixiAnimation.update( 0.00001 );

            // Return the track entry generated by this call so listeners above may respond to it.
            return ( this._trackEntry as ITrackEntry );
        }

        /**
         * Advances the spine animation a set amount of time
         * @param dt Time to advance animation
         */
        public advance( dt: number ): void {
            if ( this._pixiAnimation ) {
                this._pixiAnimation.update( dt );
            }
        }

        /**
         * Sets the bones, constraints and slots of the animation skeleton to their setup pose.
         */
        public setToSetupPose(): void {
            if ( !this._pixiAnimation ) {
                zenDiagnostics.error( `(${this.assetName}:${this.name}) Attempt to setupPose on a nonexistent pixi animation.` );
            }

            this._pixiAnimation.skeleton.setToSetupPose();
        }

        /**
         * Sets the bones & constraints of the animation skeleton to their setup pose.
         */
        public setBonesToSetupPose(): void {
            if ( !this._pixiAnimation ) {
                zenDiagnostics.error( `(${this.assetName}:${this.name}) Attempt to set bones to setupPose on a nonexistent pixi animation.` );
            }
            this._pixiAnimation.skeleton.setBonesToSetupPose();
        }

        /**
         * Sets the slots of the animation skeleton to their setup pose.
         */
        public setSlotsToSetupPose(): void {
            if ( !this._pixiAnimation ) {
                zenDiagnostics.error( `(${this.assetName}:${this.name}) Attempt to set slots to setupPose on a nonexistent pixi animation.` );
            }
            this._pixiAnimation.skeleton.setSlotsToSetupPose();
        }

        /**
         * Sets the animation mixing using the names of animations from and to with a time duration in seconds
         * @param fromName the name of the animation to mix from
         * @param toName the name of the animation to mix (transition) to
         * @param duration number representing seconds
         */
        public setMix( fromName: string, toName: string, duration: number ): void {
            if ( this._pixiAnimation ) {
                this._pixiAnimation.stateData.setMix( fromName, toName, duration );
                return;
            }
            // do nothing if there is no _pixiAnimation but log a warning
            zenDiagnostics.warn( "WARNING: Attempt to setMix on a PixiSpineAnimation that has no valid underlying animation", this );
        }

        /**
         * Clears all listeners.
         */
        public clearAllListeners(): void {

            // spine listeners
            this._pixiAnimation.state.onComplete = undefined;
            this._pixiAnimation.state.clearListenerNotifications();
            this._pixiAnimation.state.clearListeners();

            // remove the normal pixi sprite interaction event bindings
            this._pixiAnimation.removeAllListeners();
        }

        /**
         * Retrieves the transformation for a given attachment in the current spine sequence
         * @param attach The name of the attachment to query
         */
        public getAttachmentTransform( attach: string ): Zen.AlphaTransform {
            let skel = this._pixiAnimation.skeleton;
            for ( let slot of skel.slots ) {
                let bone = slot.bone;
                if ( bone.data.name === attach ) {
                    let trans = new Zen.AlphaTransform();
                    trans.position = new Zen.Vector3( bone.worldX, bone.worldY, 0 );
                    trans.scale = new Zen.Vector3( bone.getWorldScaleX(), bone.getWorldScaleY(), 1.0 );
                    trans.rotation = new Zen.Vector3( bone.getWorldRotationX() * Math.PI / 180.0, 0, 0 );
                    trans.alpha = slot.color.a;
                    return trans;
                }
            }
            return undefined;
        }

        /**
         * Attaches a named attachment to a named slot.
         * For example: You can use this to mix and match heads and bodies from different skins
         * @param slotName the name of the slot to which an attachment is to be set
         * @param attachmentName the name of the attachment to be attached to the slot
         */
        public setAttachment( slotName: string, attachmentName: string ): void {
            if ( !this._pixiAnimation ) {
                zenDiagnostics.error( `(${this.assetName}:${this.name}) PixiSpineAnimation::setAttachment() attempted attachment set on an undefined pixi animation.` );
            }
            this._pixiAnimation.skeleton.setAttachment( slotName, attachmentName );
        }

        /**
         * Returns the root bone of the animation skeleton. (can return undefined if there is no root)
         */
        public getRootBone(): PixiSpineBone {
            let bone: PixiSpineBone;

            let pixiBone = this._pixiAnimation.skeleton.getRootBone();

            if ( pixiBone ) {
                bone = new PixiSpineBone( name, pixiBone );
            }

            return bone;
        }

        /**
         * Finds the given bone in the animation's skeleton.
         * @param name the bone name
         */
        public findBone( name: string ): PixiSpineBone {

            let bone: PixiSpineBone;

            let pixiBone = this._pixiAnimation.skeleton.findBone( name );
            if ( pixiBone ) {
                bone = new PixiSpineBone( name, pixiBone );
            } else {
                zenDiagnostics.error( `(${this.assetName}:${this.name}) Animation bone "${name}" was NOT found!` );
            }

            return bone;
        }

        /**
         * Get the track entry from the underlying Pixi-Spine animator by its track index.
         * @param trackIndex The index of the track to get.
         * @returns The track entry with the given index.
         */
        public getTrackEntryByIndex( trackIndex: number ): ITrackEntry {
            return ( this._pixiAnimation.state.tracks[trackIndex] as ITrackEntry );
        }
    }
}
