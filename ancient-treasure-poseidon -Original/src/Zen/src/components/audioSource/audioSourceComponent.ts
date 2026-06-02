/// <reference path="../baseComponent.ts" />
/// <reference path="../../../interfaces/components/IComponent.ts" />
/// <reference path="../../../interfaces/audio/IAudioController.ts" />

module Zen {

    /**
     * An audio source component allows audio to be played relative to a game object. Audio source components
     * are configured to listen for messages with certain codes (message codes being strings) and respond by
     * executing pre-configured sound actions, which are also denoted by string name identifiers. Many sound
     * actions can be mapped to a single message code, all executing when a message with that code is received.
     */
    export class AudioSourceComponent extends BaseComponent implements IAudioController {

        /**
         * Returns the string representation of this component's type.
         */
        public get typeName(): string {
            return "AudioSource";
        }

        /**
         * A mapping of action names to queued timers which will execute that action.
         */
        private _activeTimers: Dictionary<string> = {};

        /**
         * Represents audio actions which were requested for play while their asset wasn't yet loaded or decoded.
         */
        private _queuedActions: AudioAction[];

        /**
         * The audio adapter which handles action requests from this source.
         */
        private _adapter: IAudioAdapter;

        /**
         * A mapping of action codes to the sound actions that should be executed by this source in response to that message code.
         */
        private _messageActions: Dictionary<string[]> = {};

        /**
         * The name that this audio source can be referenced by.
         */
        public name: string;

        /**
         * Represents the number of sound clips that can be playing from this source simultaneously.
         */
        public maxConcurrentSounds: number;

        /**
         * True if this audio source is currently listening to any messages.
         */
        public isListening: boolean;

        /**
         * Stands up the component from a JSON configuration.
         * @param config A JSON object containing fields representing an audio source component's configuration.
         */
        public constructor( config: AudioSourceComponentConfig ) {
            super( config );
            this._queuedActions = [];
            this.maxConcurrentSounds = config.maxConcurrentSounds;
            this._messageActions = config.messageActions;

            // Create an empty container object to prevent warnings. This will also be used in the editor
            // leter on to attach visible gizmos to.
            this.displayObject = RenderManager.getRenderer().getContainer();
        }

        /**
         * Cleans up objects referenced by the component.
         */
        public destroy(): void {
            for ( let i = 0; i < this._queuedActions.length; i++ ) {
                this._queuedActions[i] = undefined;
            }
            this._queuedActions = undefined;

            if ( this._activeTimers !== undefined ) {
                for ( const actionIdentifier in this._activeTimers ) {
                    if ( this._activeTimers.hasOwnProperty( actionIdentifier ) ) {
                        Zen.TimerManager.stopTimer( this._activeTimers[actionIdentifier] );
                        delete this._activeTimers[actionIdentifier];
                    }
                }
                this._activeTimers = undefined;
            }

            if ( this._adapter ) {
                this._adapter.destroy();
                this._adapter = undefined;
            }
            super.destroy();
        }

        /**
         * Performs initialization and linking routines on this component.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );

            // Get an adapter instance from the audio system.
            if ( AudioSystem.isReady ) {
                this.requestAdapter();
            } else {

                // The audio system isn't ready, so listen for when it is.
                this.subscribe( AudioSystem.MESSAGES.AudioSystemReady, this.onRequestAdapterMessage.bind( this ) );
            }

            // Subscribe to messages from our message actions, don't subscribe until we have _adapter ready
            if ( Utilities.exists( this._messageActions ) ) {
                this.subscribeAll( Object.keys( this._messageActions ), this.onMessage.bind( this ) );
            }

            // Subscribe last to ensure everything has initialized
            this.subscribe( AudioSystem.MESSAGES.CategoryMuteChange, this.onCategoryMuteChange.bind( this ) );
            this.subscribe( AudioSystem.MESSAGES.AssetDecoded, this.onDecodeComplete.bind( this ) );
            this.isListening = true;
        }

        /**
         * Passes down delta time to the adapter who handles updating audio on a lower level.
         * @param dt The amount of time that has passed since the last update tick.
         */
        public update( dt: number ): void {
            if ( Utilities.exists( this._adapter ) ) {
                this._adapter.update( dt );
            }
            super.update( dt );
        }

        /**
         * Message handler override. Audio sources are only concerned with messages they're configured to listen to and with categoric mutes.
         * @param message The incoming message send by the messaging system.
         * @returns True if the message was handled by the audio source, false otherwise.
         */
        public onMessage( message: IMessage ): boolean {
            if ( this.isListening ) {

                // Ensure that the received message code is in our message action map, meaning it's a message we should handle.
                const actionNames = this._messageActions[message.code];
                if ( Utilities.exists( actionNames ) ) {

                    // Iterate the audio actions mapped to this message code and execute each of them.  Use complex string replacement
                    // so that the message parcel can influence the action.
                    for ( const actionName of actionNames ) {
                        this.executeAction( StringUtilities.parseComplexString( actionName, message.parcel ), message.parcel );
                    }
                    return true;
                } else {
                    return super.onMessage( message );
                }
            }

            return false;
        }

        /**
         * Plays audio as defined by an existing audio action.
         * @param action The audio action who should be played.
         * @returns True if the sound was played successfully.
         */
        public play( action: AudioAction ): boolean {
            if ( action.grabBag !== undefined ) {
                const clipName = AudioSystem.getRandomFromGrabBag( action.grabBag );
                return this._adapter.play( clipName, action.category, action.options.loop, action.options.volume );
            } else {
                return this._adapter.play( action.clip, action.category, action.options.loop, action.options.volume );
            }
        }

        /**
         * Fades audio as defined by an existing audio action.
         * @param action The audio action whose properties will be used to perform the fade.
         * @returns True if the fade was started successfully.
         */
        public fade( action: AudioAction ): boolean {
            const options = action.options;
            if ( action.grabBag !== undefined ) {
                const clipName = AudioSystem.getRandomFromGrabBag( action.grabBag );
                return this._adapter.fade( clipName, action.category, options.fromVolume, options.toVolume,
                    options.duration, options.loop, options.stopOnEnd );
            } else {
                return this._adapter.fade( action.clip, action.category, options.fromVolume, options.toVolume,
                    options.duration, options.loop, options.stopOnEnd );
            }
        }

        /**
         * Returns the volume that each instance of the clip with the specified name is playing at.
         * @param clipName Optional. The name of the clip whose volumes should be retrieved.
         * @returns The volume of each instance of the specified clip playing from this audio source. If a clip name
         * isn't specified, all playback volumes are returned.
         */
        public getVolume( clipName?: string ): number[] {
            return this._adapter.getVolume( clipName );
        }

        /**
         * Returns the current timeline positions of all instances of the specified clip playing from this controller.
         * @param clipName Optional. The clip name to get playback times for. If no clip name is provided, all playback times are returned.
         * @returns The playback time for each instance of the specified clip playing from this audio source. If a clip
         * name isn't specified, all playback times are returned.
         */
        public getPlaybackTime( clipName?: string ): number[] {
            return this._adapter.getPlaybackTime( clipName );
        }

        /**
         * Sets the current timeline position for playing instances of a specific clip.
         * @param clipName The name of the clip to set the playback position for.
         * @param time The new timeline position to put the clips at, in seconds.
         */
        public setPlaybackTime( clipName: string, time: number ): void {
            this._adapter.setPlaybackTime( clipName, time );
        }

        /**
         * Signifies if any clips are playing from this audio source, optionally only checking for instances of a specific clip.
         * @param clipName Optional. The name of the clip whose play state should be retrieved.
         * @returns True if any instances of the specified clip are currently playing from this audio source, or if any
         * clips are playing if no clip was provided.
         */
        public isPlaying( clipName?: string ): boolean {
            return this._adapter.isPlaying( clipName );
        }

        /**
         * Set the mute state of a specific sound category. Different sound actions can have a category associated with them.
         * @param category The category which should be muted.
         * @param mute The new mute state for that category.
         */
        public setCategoryMute( category: string, mute: boolean ): void {
            if ( Utilities.exists( this._adapter ) ) {
                this._adapter.setCategoryMute( category, mute );
            }
        }

        /**
         * Foricbly stop all instances of the specified clip playing from this audio source.
         * @param clipName The name of the clip to halt play of.
         */
        public stop( clipName: string ): void {
            this._adapter.stop( clipName );
        }

        /**
         * Forcibly stops all clips playing from this audio source.
         */
        public stopAll(): void {
            this._adapter.stopAll();
        }

        /**
         * Pauses playing of all instances of the specified clip playing from this audio source.
         * @param clipName The string name clip to pause playing of.
         */
        public pause( clipName: string ): void {
            this._adapter.pause( clipName );
        }

        /**
         * Resumes playing of all instances of the specified clip playing from this audio source.
         * @param clipName The string name clip to resume playing of.
         */
        public resume( clipName: string ): void {
            this._adapter.resume( clipName );
        }

        /**
         * Sets the volume that instances of a clip should be played at from this audio sources.
         * @param volume The new volume to play the clip at.
         * @param clipName Optional. The name of the clip whose volume should be changed. If not specified, all playing clip volumes will be changed.
         */
        public setVolume( volume: number, clipName?: string ): void {
            this._adapter.setVolume( volume, clipName );
        }

        /**
         * Creates a duplicate audio source component with the same configuration as this one.
         * @returns An audio source configured the same way as the one clone was called on.
         */
        public clone(): GameEntity {
            const cloneObj = new AudioSourceComponent( this._config as AudioSourceComponentConfig );
            return cloneObj;
        }

        /**
         * Parses the values of an audio action and calls the appropriate functions. Also iterates through the child
         * audio actions of that action and does the same thing.
         * @param action The action to execute, either its name or the action object itself.
         * @param context The context from which this action was executed. If the action has a conditional configured, this is passed to its
         * evaluation to determine if the action should be executed.
         */
        public executeAction( action: AudioAction | string, context: Dictionary<any> = {} ): void {

            // This only happens if we're configured to listen for a message that happens very early in engine standup.
            if ( this._adapter === undefined ) {
                return;
            }

            // Assume a string is an action name and get the action object from the audio system.
            if ( typeof action === "string" ) {
                const actionData = AudioSystem.getAction( action );

                if ( actionData !== undefined ) {
                    action = actionData;
                } else {
                    zenDiagnostics.warn( "AudioSourceComponent", this.name, "failed to load data for action", action );
                    return;
                }
            }

            // Clone the action before replacing complex strings so the replacement doesn't override the original with something
            // context-specific.
            action = Zen.ObjectUtilities.clone( action ) as AudioAction;
            Zen.ObjectUtilities.replaceComplexStrings( action, context );

            // Don't do anything if the action's conditions aren't currently met.
            if ( action.conditions !== undefined && !action.conditions.evaluate( context ) ) {
                return;
            }

            // Properly handle what should be done for this action type
            if ( !AudioSystem.isActionReadyToPlay( action ) ) {
                this.handleUnloadedAction( action );
                return;
            }

            // Determine if we should execute the action based on its play condition.
            if ( !this.meetsPlayCondition( action ) ) {
                return;
            }

            // We need to form an array of all actions to execute -- this one and its children.
            // We could just call executeAction on the children directly, but it can create infinite loops if badly configured.
            const actions = [action];

            if ( action.childActions ) {
                for ( const child of action.childActions ) {
                    const childAction = AudioSystem.getAction( child );

                    // If the child has conditions, only execute it if its conditions pass.
                    if ( childAction.conditions !== undefined && !childAction.conditions.evaluate( context ) ) {
                        continue;
                    }

                    // Properly handle what should be done for this action type
                    if ( !AudioSystem.isActionReadyToPlay( childAction ) ) {
                        this.handleUnloadedAction( childAction );
                        continue;
                    }

                    // Also ensure we meet the play conditions of the child (e.g. actions can be configured to only execute if its clip
                    // isn't already playing from this audio source).
                    if ( !this.meetsPlayCondition( childAction ) ) {
                        continue;
                    }

                    actions.push( childAction );
                }
            }

            for ( const actionToExecute of actions ) {

                // Don't execute one-shot play actions if the audio system is paused.
                if ( AudioSystem.isPaused && actionToExecute.action === AudioActionType.PLAY && !action.options.autoPlayOnLoad ) {
                    continue;
                }

                // Apply random chance for actions to be executed.
                if ( action.options.chance < 1 && Math.random() > action.options.chance ) {
                    continue;
                }

                // Clear active timers for actions matching the one that this action is stopping.
                const identifier = actionToExecute.grabBag !== undefined ? actionToExecute.grabBag : actionToExecute.clip;
                if ( this._activeTimers[identifier] !== undefined ) {
                    if ( actionToExecute.action === AudioActionType.STOP ||
                        ( actionToExecute.action === AudioActionType.FADE && actionToExecute.options.stopOnEnd ) ) {
                        TimerManager.stopTimer( this._activeTimers[identifier] );
                    }
                }

                // Allow for a delay on actions.
                if ( actionToExecute.options.delay > 0 ) {

                    // Store the name of the started timer for later cleanup.
                    let timerName: string = "AudioSourceComponent:" + this.name + ":" + actionToExecute.name;
                    timerName = TimerManager.startUniqueTimer( timerName, actionToExecute.options.delay,
                        this.callAction.bind( this, actionToExecute ) );
                    this._activeTimers[identifier] = timerName;

                } else {
                    this.callAction( actionToExecute );
                }
            }
        }

        /**
         * Called when an asset finished decoding.
         * @param message The message containing info about the decoded asset.
         * @returns True if this decode led to the playing of at least one queued autoplay audio action.
         */
        protected onDecodeComplete( message: IMessage ): boolean {

            // Store the old number of autoplay events so we can know if any were filtered.
            const numAutoplay = this._queuedActions.length;

            // Filter the events to find, execute, and remove autoplay events whose asset decoding triggered this callback.
            this._queuedActions = this._queuedActions.filter( ( queuedAction ) => {

                let potentialClips: string[] = [];

                // If the action is a bag, we have to check each of its available clips to see if any can be used.
                if ( Utilities.exists( queuedAction.grabBag ) ) {
                    potentialClips = AudioSystem.getGrabBagClips( queuedAction.grabBag );
                } else {

                    // Otherwise we just have the one.
                    potentialClips = ArrayUtilities.wrapAsArray( queuedAction.clip );
                }

                // Check potential clips for this action to see if any are ready to go.
                for ( const clip of potentialClips ) {

                    // Grab the name of the asset containing this autoplay context's clip.
                    const assetName = AudioSystem.getAssetByClip( clip, true );

                    // The parcel of a decode message is the name of the file decoded. We only need to continue if that
                    // name is the one containing this autoplay's clip.
                    // Also check the audio system for readiness to ensure everything is good to go.
                    // This means that bags will autoplay only once the final clip has loaded.
                    if ( message.parcel === assetName && AudioSystem.isActionReadyToPlay( queuedAction ) ) {
                        this.executeAction( queuedAction );
                        return false;
                    }
                }

                return true;
            } );

            // If these numbers don't match, then something was filtered out, meaning we utilized the message!
            return ( numAutoplay !== this._queuedActions.length );
        }

        /**
         * Performs the call to the right method on the audio source based on the type of the action.
         * @param actions The action to pass to the appropriate methods.
         */
        private callAction( action: AudioAction ): void {

            // Clear out any stored timer names for this action.
            const identifier = action.grabBag !== undefined ? action.grabBag : action.clip;
            delete this._activeTimers[identifier];

            // This only happens if we're configured to listen for a message that happens very early in engine standup OR
            // if the level containing this component happens to be unloaded asynchronously.
            if ( this._adapter === undefined ) {
                return;
            }

            switch ( action.action ) {
                case AudioActionType.PLAY:
                    this.play( action );
                    break;
                case AudioActionType.FADE:
                    this.fade( action );
                    break;
                case AudioActionType.STOP:

                    // If the stop action has a grab bag configured, stop all clips from that grab bag.
                    if ( action.grabBag !== undefined ) {
                        const grabBagClips = AudioSystem.getGrabBagClips( action.grabBag );
                        for ( const clipName of grabBagClips ) {
                            this.stop( clipName );
                        }
                    } else {
                        this.stop( action.clip );
                    }
                    break;
                case AudioActionType.PAUSE:
                    this.pause( action.clip );
                    break;
                case AudioActionType.RESUME:
                    this.resume( action.clip );
                    break;
            }
        }

        /**
         * Handles an audio action appropriately if it was requested for execution before its asset was loaded.
         * @param action The action whose asset wasn't yet loaded.
         */
        private handleUnloadedAction( action: AudioAction ): void {
            const numQueuedActions = this._queuedActions.length;

            switch ( action.action ) {

                // Unloaded play requests need to be queued for play in the future if configured to do so.
                case AudioActionType.PLAY:
                    if ( action.options.autoPlayOnLoad ) {
                        this._queuedActions.push( action );
                    }
                    break;

                // Fades which stop their clips should remove queued actions which are meant to play that clip.
                // Otherwise, we'll just modify the volume of the queued clip to the target volume of the fade.
                case AudioActionType.FADE:

                    // We need to track if there was an existing queued action to play the clip that this action fades because if a
                    // fade action is received for a clip that isn't playing, it acts additionally as a play request.
                    let foundQueuedAction: boolean = false;

                    // Find any queued actions for the clip meant to be faded.
                    for ( let i = ( numQueuedActions - 1 ); i >= 0; --i ) {
                        const queuedAction = this._queuedActions[i];
                        if ( this.compareActions( queuedAction, action ) ) {
                            foundQueuedAction = true;

                            // If the fade is meant to stop the clips, just skip the fade and remove them.
                            if ( action.options.stopOnEnd ) {
                                this._queuedActions.splice( i, 1 );

                                // Otherwise, skip the fade by setting the queued action to the fade's target volume.
                            } else {
                                this._queuedActions[i].options.volume = action.options.toVolume;
                            }
                        }
                    }

                    // If we didn't find any queued actions for this clip, we want to queue a new one to represent how fades
                    // can additionally act as play requests.
                    if ( !foundQueuedAction ) {
                        const newAction = action.clone(
                            {
                                action: AudioActionType.PLAY,
                                volume: action.options.toVolume
                            }
                        );
                        this._queuedActions.push( newAction );
                    }

                    break;

                // Stops should just always remove queued play actions for that clip, like stopOnEnd fades.
                case AudioActionType.STOP:
                    for ( let i = ( numQueuedActions - 1 ); i >= 0; --i ) {
                        const queuedAction = this._queuedActions[i];
                        if ( this.compareActions( queuedAction, action ) ) {
                            this._queuedActions.splice( i, 1 );
                        }
                    }
                    break;
            }
        }

        /**
         * Validates whether an audio action should be played by this audio source based on its required play status.
         * @param action The action whose play condition should be validated.
         * @returns True if the action currently meets the requirements to be played by this audio source.
         */
        private meetsPlayCondition( action: AudioAction ): boolean {
            switch ( action.options.requiredPlayStatus ) {
                case AudioPlayCondition.ONLY_IF_NOT_PLAYING:
                    if ( this.isPlaying( action.clip ) ) {
                        return false;
                    }
                    break;
                case AudioPlayCondition.ONLY_IF_PLAYING:
                    if ( !this.isPlaying( action.clip ) ) {
                        return false;
                    }
                    break;
            }
            return true;
        }

        /**
         *
         * @param action The action to be validated.
         * @param compareAgainst The action the validated one should be compared to.
         * @returns True if the action's clip name or grab bag name (whichever is configured) matches compareAgainst's, or true if the action
         * has a clip contained in compareAgainst's grab bag.
         */
        private compareActions( action: AudioAction, compareAgainst: AudioAction ): boolean {

            // Validate in case an invalid action was passed in via something like AudioSystem.getAction()
            if ( action === undefined || compareAgainst === undefined ) {
                return false;

                // If they both have grab bags set, they must match.
            } else if ( action.grabBag !== undefined && compareAgainst.grabBag !== undefined ) {
                return action.grabBag === compareAgainst.grabBag;

                // If the action has a grab bag set and the one it's comparing against doesn't, they can't match.
            } else if ( action.grabBag !== undefined && compareAgainst.grabBag === undefined ) {
                return false;

                // If the action has a clip and the one it's comparing against has a grab bag, they match if the grab bag contains the clip.
            } else if ( compareAgainst.grabBag !== undefined ) {
                return ( AudioSystem.getGrabBagClips( compareAgainst.grabBag ).indexOf( action.clip ) !== -1 );

                // In this case, neither have a grab bag specified, so their clips must match.
            } else {
                return action.clip === compareAgainst.clip;
            }
        }

        /**
         * Handles the changing of a category's mute state.
         * @param message The message containing category mute state info.
         */
        private onCategoryMuteChange( message: IMessage ): boolean {
            this.setCategoryMute( message.parcel.category, message.parcel.mute );
            return true;
        }

        /**
         * Requests an adapter from the audio system.
         */
        private requestAdapter(): void {
            if ( Utilities.exists( this._adapter ) ) {
                zenDiagnostics.warn( "AudioSourceComponent " + this.name + " requested an adapter after it already had one." );
                return;
            }

            this._adapter = AudioSystem.getAdapterInstance( this.maxConcurrentSounds );
            this.unsubscribe( AudioSystem.MESSAGES.AudioSystemReady );
        }

        /**
         * Message handler for "requestAdapter"
         * @param message The message received
         */
        private onRequestAdapterMessage( message: IMessage ): boolean {
            this.requestAdapter();
            return true;
        }
    }
}