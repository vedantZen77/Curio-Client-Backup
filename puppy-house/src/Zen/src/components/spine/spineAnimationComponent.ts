module Zen {
  /**
   * Component to handle a SpineAnimation object and all of its animations and sequences
   */
  export class SpineAnimationComponent
    extends BaseComponent
    implements IAnimationComponent
  {
    /**
     * The ID of the current playing animation
     */
    private _animationId: string;

    /**
     * The ID of the current playing animation sequence
     */
    private _animationSequenceId: string;

    /**
     * The animation ID to call the next time play is called without parameters
     */
    private _nextAnimationId: string;

    /**
     * The animation sequence ID to call the next time a sequence is played with no parameters
     */
    private _nextAnimationSequenceId: string;

    /**
     * The base asset name (default/original) to revert to when leaving orientation-specific assets.
     */
    private _baseAssetName: string;

    /**
     * The base secondary assets to revert to when leaving orientation-specific assets.
     */
    private _baseSecondaryAssets: SpineSecondaryAssetConfig[];

    /**
     * Base transform snapshot to restore before applying orientation overrides.
     */
    private _baseTransform: any;

    /**
     * The reference to the associated SpineAnimation object
     */
    private _animation: ISpineAnimation;

    /**
     * The name of the JSON asset this Spine animator draws from
     */
    private _assetName: string;

    /**
     * Whether this animator will loop the animation
     */
    private _loop: boolean;

    /**
     * Whether to break the current looping sequence the next time it completes
     */
    private _breakThisLoop: boolean = false;

    /**
     * Whether this component should play automatically when it is created
     */
    private _autoPlay: boolean;

    /**
     *  The current skin applied to the animator
     */
    private _skin: string;

    /**
     * The callbacks to call on animation completion, by track index
     */
    private _onCompleteCallbacks: NumericDictionary<Function[]> = {};

    /**
     * The callbacks to call on completion of the current sequence
     */
    private _onSequenceCompleteCallbacks: Function[] = [];

    /**
     * The listener to events sent up from Spine
     */
    private _listener: ISpineEventHandler;

    /**
     * Whether this animator is in a paused state
     */
    private _isPaused: boolean = false;

    /**
     * The playback time scaling of the animation
     */
    private _timeScale: number = 1;

    /**
     * Used to count down the frames from when a secondary asset is available to when the swap occurs.
     * A negative value indicates either no secondary asset swap is needed or none is available.
     */
    private _secondarySwapCountdown: number = -1;

    /**
     * The currently used asset definition's index.
     * -1 is the initially loaded asset.
     */
    private _currentAssetIndex = -1;

    /**
     * The highest currently available loaded asset definition's index.
     * -1 is the initially loaded asset.
     */
    private _availableLoadedAssetIndex = -1;

    /**
     * Whether to make this animator visible and full opacity whenever it is played
     */
    private _setVisibleOnPlay: boolean;

    /**
     * The messages to listen for to reset this component to it's initial state
     */
    private _resetMessages: string[];

    /**
     * Messages to change skins
     */
    private _skinChangeMessages: Dictionary<string>;

    /**
     * The list of all animation sequences available for this animator
     */
    private _animationSequences: ISpineAnimationSequence[] = [];

    /**
     * The list of all animation aliases available for this animator
     */
    private _animationAliases: ISpineAnimationAlias[] = [];

    /**
     * The current running animation sequence, as a set of action queues by track index
     */
    private _currentSequence: NumericDictionary<ActionQueue> = {};

    /**
     * The configuration for the current running sequence
     */
    private _currentSequenceConfig: ISpineAnimationSequence;

    /**
     * The last received context under which an animation was requested to play.
     *
     * This will always be the parcel of the last message which triggered a call to {@link onPlayMessage}.
     */
    private _lastPlayContext: any;

    /**
     * The most recent track to have an animation played on it.
     */
    private _latestTrackPlayed: number;

    /**
     * The indices of tracks pending completion.
     */
    private _tracksPendingCompletion: number[] = [];

    /**
     * Casted config
     */
    protected _typedConfig: SpineAnimationComponentConfig;

    /**
     * Creates a new instance of a spine animation component.
     * @param config The configuration for this component.
     */
    public constructor(config: SpineAnimationComponentConfig) {
      super(config);

      this._typedConfig = config as SpineAnimationComponentConfig;

      // Count Spine components in the game
      SpineAnimationStatisticManager.objectCount++;

      // Initial animation info
      this._assetName = config.assetName;
      this.setAnimationId(config.animationId);
      this._loop = config.loop;
      this._autoPlay = config.autoPlay;
      this._setVisibleOnPlay = config.setVisibleOnPlay;
      if (config.skin) {
        this._skin = config.skin;
      }
      if (config.timeScale) {
        this._timeScale = Number(config.timeScale);
        if (isNaN(this._timeScale)) {
          this._timeScale = 1;
        }
      }

      // The list of available sequences
      if (config.animationSequences) {
        this._animationSequences = config.animationSequences;
        for (const animationSequence of this._animationSequences) {
          if (animationSequence.playConditions !== undefined) {
            animationSequence.playConditions = new Zen.Conditional(
              animationSequence.playConditions,
            );
          }
        }
      }

      // The list of aliases
      if (config.animationAliases) {
        this._animationAliases = config.animationAliases;
        for (const animationAlias of this._animationAliases) {
          if (animationAlias.playConditions !== undefined) {
            animationAlias.playConditions = new Zen.Conditional(
              animationAlias.playConditions,
            );
          }
        }
      }

      // Whether this should actively update
      this.isActive = !RenderManager.getSpineGlobalAutoUpdate();

      // The messages to reset this to initial
      this._resetMessages = config.resetMessages;

      // Messages to perform skin changes
      this._skinChangeMessages = config.skinChangeMessages;
    }

    /**
     * Disposes of this object.
     */
    public destroy(): void {
      this.clearAllListeners();
      this.eventListener = undefined;
      this._animation = undefined;

      // Destroy any potentially active action queues.
      if (this._currentSequence !== undefined) {
        for (const sequenceKey of Object.keys(this._currentSequence)) {
          this._currentSequence[sequenceKey].skip();
          this._currentSequence[sequenceKey].destroy();
        }
        this._currentSequence = undefined;
      }

      SpineAnimationStatisticManager.objectCount--;
      super.destroy();
    }

    /**
     * Performs initialization and linking routines on this component.
     * @param components The collection of components to link from.
     * @param behaviors The collection of behaviors to link from.
     */
    public initialize(
      components: ComponentDictionary,
      behaviors: BehaviorDictionary,
    ): void {
      super.initialize(components, behaviors);
    }

    /**
     * Gets the transform. use it to get/set position, scale, and orientation properties.
     */
    public get transform(): Zen.AlphaTransform {
      return this._animation.transform as Zen.AlphaTransform;
    }

    /**
     * Sets the transform to the one provided.
     */
    public set transform(transform: Zen.AlphaTransform) {
      this._animation.transform.copyFrom(transform);
    }

    /**
     * Gets the animation identifier.
     */
    public get animationId(): string {
      if (this._animation) {
        this._animationId = this._animation.animationId;
      }
      return this._animationId;
    }

    /**
     * Gets the next animation identifier.
     */
    public get nextAnimationId(): string {
      return this._nextAnimationId;
    }

    /**
     * Sets the next animation identifier.
     */
    public set nextAnimationId(value: string) {
      this._nextAnimationId = value;
    }

    /**
     * Gets the animation sequence identifier.
     */
    public get animationSequenceId(): string {
      return this._animationSequenceId;
    }

    /**
     * Gets the next animation sequence identifier.
     */
    public get nextAnimationSequenceId(): string {
      return this._nextAnimationSequenceId;
    }

    /**
     * Sets the next animation sequence identifier.
     */
    public set nextAnimationSequenceId(value: string) {
      this._nextAnimationSequenceId = value;
    }

    /**
     * Gets whether this animation should begin playing automatically.
     */
    public get autoPlay(): boolean {
      return this._autoPlay;
    }

    /**
     * Sets the event listener of the Spine animation.
     * @param value The animation event listener.
     */
    public set eventListener(value: ISpineEventHandler) {
      // zenDiagnostics.log( "Setting eventListener to ", value );
      if (value !== undefined) {
        if (this._animation !== undefined) {
          this._animation.setEventHandler(value);
        }
        this._listener = value;
      } else {
        this._listener = undefined;
      }

      // zenDiagnostics.log("eventListener set")
    }

    /**
     * Gets the current pause state.
     */
    public get isPaused(): boolean {
      return this._isPaused;
    }

    /**
     * Gets the current pause state.
     * @param value The pause state to be set.
     */
    public set isPaused(value: boolean) {
      this._isPaused = value;
    }

    /**
     * Gets the current skin.
     */
    public get skin(): string {
      return this._skin;
    }

    /**
     * Sets the current skin.
     * @param value The skin to be assigned.
     */
    public set skin(value: string) {
      if (this._animation !== undefined) {
        this._animation.skin = value;
      }
      this._skin = value;
    }

    /**
     * Gets whether this animation is set to loop.
     */
    public get loop(): boolean {
      return this._loop;
    }

    /**
     * Sets whether this animation is set to loop.
     * @param value Whether or not the animation should loop.
     */
    public set loop(value: boolean) {
      if (this._animation !== undefined) {
        this._animation.loop = value;
      }
      this._loop = value;
    }

    /**
     * Gets the timeScale (playback speed factor) of the spine animation
     */
    public get timeScale(): number {
      if (this._animation) {
        this._timeScale = this._animation.timeScale;
      }
      return this._animation.timeScale;
    }

    /**
     * Sets the timeScale (playback speed factor) of the spine animation
     */
    public set timeScale(value: number) {
      this._timeScale = value;
      if (this._animation) {
        this._animation.timeScale = this._timeScale;
      }
    }

    /**
     * Gets the time for the current animation track. Returns 0 if no animation is present.
     */
    public get trackTime(): number {
      if (this._animation !== undefined) {
        return this._animation.trackTime;
      } else {
        return 0;
      }
    }

    /**
     * Sets the time for the current animation track.
     */
    public set trackTime(value: number) {
      if (this._animation !== undefined) {
        this._animation.trackTime = value;
      }
    }

    /**
     * Sets the visibility and alpha of this component
     * @param isVisible Whether the component should be made visible
     */
    public setVisibility(isVisible: boolean) {
      this.isVisible = isVisible;
      this.displayObject.alpha = isVisible ? 1.0 : 0.0;
    }

    /**
     * Sets the configured properties of this component
     * @param properties The properties to set
     */
    public setProperties(properties: any) {
      for (let key of Object.keys(properties)) {
        ObjectUtilities.setDeep(this, key, properties[key]);
      }
    }

    /**
     * Adds a callback function to the array of those called on animation complete
     * @param callback The function to be called
     * @param trackIndex The animation track to listen for completion on. Leave this blank to listen for the first completion on any track.
     */
    public addOnCompleteCallback(
      callback: Function,
      trackIndex: number = -1,
    ): void {
      // Ensure the numbered array exists
      if (this._onCompleteCallbacks[trackIndex] === undefined) {
        this._onCompleteCallbacks[trackIndex] = [];
      }

      this._onCompleteCallbacks[trackIndex].push(callback);
    }

    /**
     * Adds a callback function to the array of those called on animation sequence complete
     * @param callback The function to be called
     */
    public addOnSequenceCompleteCallback(callback: Function): void {
      this._onSequenceCompleteCallbacks.push(callback);
    }

    /**
     * Adds the correct callback type base on which animation type is being used.
     * @param callback The function to be called.
     * @param trackIndex (Optional) The track index to listen for the completion on. Not used for sequence completion.
     */
    public addContextualCompletionCallback(
      callback: Function,
      trackIndex?: number,
    ): void {
      // If a track was specified, listen on that track.
      if (Utilities.exists(trackIndex)) {
        this.addOnCompleteCallback(callback, trackIndex);
      } else if (
        Utilities.exists(this._animationSequenceId) ||
        Utilities.exists(this._nextAnimationSequenceId)
      ) {
        // If we have a sequence queued up, use a sequence complete callback
        this.addOnSequenceCompleteCallback(callback);
      } else {
        // Listen on whatever the most recent track to be used is.
        if (Utilities.exists(this._latestTrackPlayed)) {
          this.addOnCompleteCallback(callback, this._latestTrackPlayed);
        } else {
          // Otherwise use a generic animation callback
          this.addOnCompleteCallback(callback);
        }
      }
    }

    /**
     * Default event handler will call this method when a custom Spine event is triggered.
     * It will post a message of the form zenId:SpineEvent and pass the track entry and event objects combined
     * as a parcel of format { entry: entry, event: event }
     * @param trackEntry the track entry object passed by Spine internals
     */
    public onEvent(trackEntry: ITrackEntry, event: any): void {
      Message.postPriority(
        SpineMessage.SPINE_EVENT + ":" + this.name + ":" + event.data.name,
        { entry: trackEntry, event, animator: this },
        this as any,
      );
      Message.postPriority(
        SpineMessage.SPINE_EVENT + ":" + event.data.name,
        { entry: trackEntry, event, animator: this },
        this as any,
      );
    }

    /**
     * Default event handler will call this method when animation play is complete.
     * It will post a message of the form zenId:SpineComplete and pass the entry object as a parcel
     * @param trackEntry The track entry object passed from Spine.
     */
    public onComplete(trackEntry: ITrackEntry): void {
      // Call the saved onCompleteCallbacks for the track that finished
      let callbacks: Function[] =
        this._onCompleteCallbacks[trackEntry.trackIndex];
      if (callbacks !== undefined && callbacks.length > 0) {
        // Some of these callbacks may then subscribe to the completion of this animator for the next animation
        // We have to make sure not to call any new callbacks
        let currentLength: number = callbacks.length;
        for (let index = 0; index < currentLength; index++) {
          callbacks[index]();
        }

        // If the callback caused this to be cleared, set it to empty.
        if (
          !Utilities.exists(this._onCompleteCallbacks[trackEntry.trackIndex])
        ) {
          this._onCompleteCallbacks[trackEntry.trackIndex] = [];
        } else {
          // Otherwise, clear the callbacks we handled, leaving any new ones.
          this._onCompleteCallbacks[trackEntry.trackIndex].splice(
            0,
            currentLength,
          );
        }
      }

      // Also call the callbacks for those that didn't specify a track
      callbacks = this._onCompleteCallbacks[-1];
      if (callbacks !== undefined && callbacks.length > 0) {
        // Some of these callbacks may then subscribe to the completion of this animator for the next animation
        // We have to make sure not to call any new callbacks
        let currentLength: number = callbacks.length;
        for (let index = 0; index < currentLength; index++) {
          callbacks[index]();
        }

        // If the callback caused this to be cleared, set it to empty.
        if (!Utilities.exists(this._onCompleteCallbacks[-1])) {
          this._onCompleteCallbacks[-1] = [];
        } else {
          // Otherwise, clear the callbacks we handled, leaving any new ones.
          this._onCompleteCallbacks[-1].splice(0, currentLength);
        }
      }
    }

    /**
     * Default event handler will call this method when animation play starts.
     * It will post a message of the form zenId:SpineStart and pass the entry object as a parcel
     * @param trackEntry The track entry object passed from Spine.
     */
    public onStart(trackEntry: ITrackEntry): void {}

    /**
     * Default event handler will call this method when animation play ends.
     * It will post a message of the form zenId:SpineEnd and pass the entry object as a parcel
     * @param trackEntry The track entry object passed from Spine.
     */
    public onEnd(trackEntry: ITrackEntry): void {}

    /**
     * Default event handler will call this method when animation play ends.
     * It will post a message of the form zenId:SpineDispose and pass the entry object as a parcel
     * @param trackEntry The track entry object passed from Spine.
     */
    public onDispose(trackEntry: ITrackEntry): void {}

    /**
     * Default event handler will call this method when animation play ends.
     * It will post a message of the form zenId:SpineInterrupted and pass the entry object as a parcel
     * @param trackEntry The track entry object passed from Spine.
     */
    public onInterrupted(trackEntry: ITrackEntry): void {}

    /**
     * Adds a Spine animation sequence to the collection.  Added sequences can be played by calling `playAnimationSequence( name )`.
     * @param sequence an ISpineAnimationSequence with one or more ISpineSequenceEntryConfig objects
     */
    public addAnimationSequence(sequence: ISpineAnimationSequence): void {
      if (sequence === undefined || sequence.name === undefined) {
        zenDiagnostics.warn(
          "Sequence must be defined and named to be added to animator " +
            this.name,
        );
        return;
      }
      if (sequence.sequenceEntries.length <= 0) {
        zenDiagnostics.warn(
          "Attempted to add sequence " +
            sequence.name +
            " with no entries configured on animator " +
            this.name,
        );
        return;
      }
      this._animationSequences.push(sequence);

      // ensure that if we programmatically add an animation sequence, the _config includes the animationSequences for copy and clone purposes
      this._typedConfig.animationSequences = this._animationSequences;

      // Subscribe to any play messages, if provided
      if (
        sequence.playMessages !== undefined &&
        sequence.playMessages.length > 0
      ) {
        this.subscribeToPlayMessages(sequence.playMessages, sequence.name);
      }
    }

    /**
     * Adds a Spine animation alias to the collection.  Added aliases can be played by calling `findAndPlay( name )`.
     * @param alias an ISpineAnimationAlias with one or more animationName strings
     */
    public addAnimationAlias(alias: ISpineAnimationAlias): void {
      if (alias === undefined || alias.aliasName === undefined) {
        zenDiagnostics.warn(
          "Alias must be defined and named to be added to animator " +
            this.name,
        );
        return;
      }
      if (alias.animationName === undefined) {
        zenDiagnostics.warn(
          "Attempted to add alias " +
            alias.aliasName +
            " with no animations configured on animator " +
            this.name,
        );
        return;
      }

      this._animationAliases.push(alias);

      // ensure that if we programmatically add an alias, the _config includes the animationAliases for copy and clone purposes
      this._typedConfig.animationAliases = this._animationAliases;

      // Subscribe to any play messages, if provided
      if (alias.playMessages !== undefined && alias.playMessages.length > 0) {
        this.subscribeToPlayMessages(alias.playMessages, alias.aliasName);
      }
    }

    /**
     * Plays the alias of the given name as a decorated wrapper to a single animation.
     * @param name The name of the animation alias. If not passed, this will use the saved nextAnimationId.
     * @param loop (Optional) Whether the animation should loop
     * @param skin (Optional) The skin to apply
     * @param track (Optional) The track on which to play
     * @param trackTime (Optional) The time within the animation to start it from
     * @param animationKey (Optional) The animation key to use if this animationId is an alias
     */
    public playAnimationAlias(
      name?: string,
      loop?: boolean,
      skin?: string,
      track?: number,
      trackTime?: number,
      animationKey?: string,
    ): void {
      // If no name was passed, defer to the saved set ID
      if (name === undefined) {
        if (this._nextAnimationId !== undefined) {
          name = this._nextAnimationId;
          this._nextAnimationId = undefined;
        } else if (this._animationId !== undefined) {
          name = this._animationId;
        } else {
          zenDiagnostics.error(
            "playAnimationAlias called with no animation alias specified.",
          );
          return;
        }
      }

      let alias = this.getAlias(name);

      // Warn if we don't actually have this alias.
      if (alias === undefined) {
        zenDiagnostics.warn(
          "Animation alias " +
            name +
            " could not be found on animator " +
            this.name,
        );
        return;
      }

      // Skip if this doesn't pass conditions.
      if (
        alias.playConditions !== undefined &&
        !alias.playConditions.evaluate(this._lastPlayContext)
      ) {
        return;
      }

      // Clone the alias config and run complex parsing on it if it is configured to do so.
      if (alias.doComplexParsing) {
        alias = Utilities.clone<ISpineAnimationAlias>(alias);
        ObjectUtilities.replaceComplexStrings(alias, this._lastPlayContext);
      }

      name = this.getAnimationFromAlias(alias, animationKey);
      skin = this.getSkinFromAlias(alias) || skin;

      if (Utilities.exists(name) && name !== "") {
        loop = alias.loop !== undefined ? alias.loop : loop;
        track = alias.trackIndex !== undefined ? alias.trackIndex : track;

        this.findAndPlay(name, loop, skin, track, trackTime);
        alias.lastAnimationPlayed = name;
      } else if (Utilities.exists(skin)) {
        this.skin = skin;
      }
    }

    /**
     * Plays the sequence of the given name as a queue of animations to be played one after the other with possible interspersed actions.
     * @param name The name of the animation sequence. If not passed, this will use the saved nextAnimationSequenceId.
     */
    public playAnimationSequence(name?: string): void {
      // If no name was passed, defer to the saved set ID
      if (name === undefined) {
        if (this._nextAnimationSequenceId !== undefined) {
          name = this._nextAnimationSequenceId;
          this._nextAnimationSequenceId = undefined;
        } else if (this._animationSequenceId !== undefined) {
          name = this._animationSequenceId;
        } else {
          zenDiagnostics.error(
            "playAnimationSequence called with no animation sequence specified",
          );
          return;
        }
      }

      this._animationSequenceId = name;

      // Find the sequence
      for (let i = 0; i < this._animationSequences.length; i++) {
        if (this._animationSequences[i].name === name) {
          if (
            this._animationSequences[i].playConditions === undefined ||
            this._animationSequences[i].playConditions.evaluate(
              this._lastPlayContext,
            )
          ) {
            if (this._setVisibleOnPlay) {
              this.setVisibility(true);
            }

            this.queueAnimationSequence(this._animationSequences[i]);
          }
          break;
        } else if (i + 1 === this._animationSequences.length) {
          zenDiagnostics.warn(
            "Animation sequence " +
              name +
              " could not be found on animator " +
              this.name,
          );
          return;
        }
      }
    }

    /**
     * Sets the bones, constraints and slots of the animation skeleton to their setup pose.
     */
    public setToSetupPose(): void {
      if (this._animation) {
        this._animation.setToSetupPose();
      } else {
        // throw an error -- this should not be called until the component has stood up an animation
        throw new Error(
          "Error: SpineAnimationComponent::setToSetupPose() - attempt to pose a nonexistent animation.",
        );
      }
    }

    /**
     * Sets the bones & constraints of the animation skeleton to their setup pose.
     */
    public setBonesToSetupPose(): void {
      if (this._animation) {
        this._animation.setBonesToSetupPose();
      } else {
        // throw an error -- this should not be called until the component has stood up an animation
        throw new Error(
          "Error: SpineAnimationComponent::setBonesToSetupPose() - attempt to pose bones on a nonexistent animation.",
        );
      }
    }

    /**
     * Sets the slots of the animation skeleton to their setup pose.
     */
    public setSlotsToSetupPose(): void {
      if (this._animation) {
        this._animation.setToSetupPose();
      } else {
        // throw an error -- this should not be called until the component has stood up an animation
        throw new Error(
          "Error: SpineAnimationComponent::setSlotsToSetupPose() - attempt to " +
            "pose slots on a nonexistent animation.",
        );
      }
    }

    /**
     * Finds the named animation or animation set and plays it.
     * Searches first for an animation, then for a set.
     * @param animationId The name of the animation or set to find and play
     * @param loop (Optional) Whether the animation should loop
     * @param skin (Optional) The skin to apply
     * @param track (Optional) The track on which to play
     * @param trackTime (Optional) The time within the animation to start it from
     * @param animationKey (Optional) The animation key to use if this animationId is an alias
     */
    public findAndPlay(
      animationId: string,
      loop?: boolean,
      skin?: string,
      track?: number,
      trackTime?: number,
      animationKey?: string,
    ): void {
      if (this.hasAlias(animationId)) {
        this.playAnimationAlias(
          animationId,
          loop,
          skin,
          track,
          trackTime,
          animationKey,
        );
      } else if (this.hasAnimationSequence(animationId)) {
        this.playAnimationSequence(animationId);
      } else if (this.hasAnimation(animationId)) {
        this.play(animationId, loop, skin, track, trackTime);
      } else {
        zenDiagnostics.warn(
          "Could not find requested animation to play " +
            animationId +
            " on animator " +
            this.name +
            " from asset " +
            this._assetName,
        );
      }
    }

    /**
     * Finds the named animation or animation set and queues it as the next to play.
     * When set, the animation must be started manually.
     * Searches first for an animation, then for a set.
     * @param animationId The name of the animation or set to find and queue up
     */
    public findAndSetNext(animationId: string): void {
      if (this.hasAnimation(animationId) || this.hasAlias(animationId)) {
        this._nextAnimationId = animationId;
        this._nextAnimationSequenceId = undefined;
      } else if (this.hasAnimationSequence(animationId)) {
        this._nextAnimationSequenceId = animationId;
        this._nextAnimationId = undefined;
      } else {
        zenDiagnostics.warn(
          "Could not find requested animation to queue " +
            animationId +
            " on animator " +
            this.name +
            " from asset " +
            this._assetName,
        );
      }
    }

    /**
     * Plays whatever is the next animation or set queued.
     */
    public playNext(): void {
      let hasAnimation: boolean = Utilities.exists(this._nextAnimationId);
      let hasSequence: boolean = Utilities.exists(
        this._nextAnimationSequenceId,
      );

      if (hasAnimation && hasSequence) {
        zenDiagnostics.warn(
          "Attempted to play next animation with both an animation and sequence queued on animator " +
            this.name +
            " from asset " +
            this._assetName +
            ". Single animation will be played by default.",
        );
      }

      if (hasAnimation) {
        this.findAndPlay(this._nextAnimationId);
      } else if (hasSequence) {
        this.findAndPlay(this._nextAnimationSequenceId);
      } else {
        zenDiagnostics.warn(
          "Attempted to play next animation with no animation or set queued on animator " +
            this.name +
            " from asset " +
            this._assetName,
        );
      }
    }

    /**
     * Play Spine animation with the passed parameters, or use the defaults defined within the object.
     * @param animationId The animation name.
     * @param loop Indicates if the animation should loop.
     * @param skin The skin to apply.
     * @param trackIndex The track on which to play the animation. Default to 0.
     * @param trackTime The time offset within the track to begin playing from.
     */
    public play(
      animationId?: string,
      loop?: boolean,
      skin?: string,
      trackIndex?: number,
      trackTime?: number,
    ): void {
      // Animation ID
      if (animationId !== undefined) {
        this.setAnimationId(animationId);
      } else if (this.nextAnimationId !== undefined) {
        // If no animation is given, use the next queued anim
        this.setAnimationId(this.nextAnimationId);
        this.nextAnimationId = undefined;
      }

      // Loop
      if (loop !== undefined) {
        this.loop = loop;
      }

      // Skin
      if (skin !== undefined) {
        this.skin = skin;
      }

      // Default track to 0.
      trackIndex = trackIndex ?? 0;
      trackTime = trackTime ?? 0;

      // Play it
      let trackEntry: ITrackEntry;
      if (this._animation !== undefined) {
        if (this.animationId && this.animationId.length > 0) {
          trackEntry = this._animation.play(
            this.animationId,
            loop,
            trackIndex,
            trackTime,
          );
          this._latestTrackPlayed = trackIndex;
        } else {
          zenDiagnostics.error(
            "Unable to play spine animation, animation ID not set! --" +
              this.gameObject.name +
              "::" +
              this.name,
          );
        }
      }

      // Set visibility
      if (this._setVisibleOnPlay) {
        this.setVisibility(true);
      }

      // Complete next frame if this is a 0 frame animation.
      if (trackEntry?.animation?.duration === 0) {
        this._tracksPendingCompletion.push(trackIndex);
      }
    }

    /**
     * Advances the spine animation a set amount of time in milliseconds.
     * @param amount The amount to advance in milliseconds.
     */
    public advance(amount: number): void {
      if (this._animation !== undefined) {
        this._animation.advance(amount);
      }
    }

    /**
     * Gets the animation alias on this animator with the given name
     * @param aliasName The name of the alias to get
     * @returns Returns the alias, or undefined if not found
     */
    public getAlias(aliasName: string): ISpineAnimationAlias {
      if (this._animation === undefined) {
        // It's not even a valid question if we get here so return undefined
        zenDiagnostics.warn(
          "WARNING: Attempted to get an animation alias in a " +
            "component lacking a valid Spine animation adapter.",
          this,
        );
        return undefined;
      }

      // Find the alias
      for (const alias of this._animationAliases) {
        if (alias.aliasName === aliasName) {
          return alias;
        }
      }

      // It wasn't found, so return undefined
      return undefined;
    }

    /**
     * Returns true if the animation alias named in the value of aliasName exists in this component
     * @param aliasName The alias to search for
     */
    public hasAlias(aliasName: string): boolean {
      return this.getAlias(aliasName) !== undefined;
    }

    /**
     * Gets an animation name from those configured under the given alias
     * @param alias The alias to draw from
     * @param animationKey (Optional) The animation key to use into the animationName dictionary.  If key is provided,
     * animationName must be a dictionary.  If key is not provided, animationName must not be a dictionary
     */
    public getAnimationFromAlias(
      alias: ISpineAnimationAlias,
      animationKey?: string,
    ): string {
      let animations: string | string[];

      if (ObjectUtilities.isObject(alias.animationName)) {
        const animationMap = alias.animationName as Zen.Dictionary<
          string | string[]
        >;
        animations =
          animationMap[animationKey] ?? animationMap.defaultAnimation;

        if (!Utilities.exists(animations)) {
          throw new Error(
            `[${this.name}] Alias ${alias.aliasName}'s animationName dictionary does not include key "${animationKey}" or a "defaultAnimation"`,
          );
        }
      } else {
        animations = alias.animationName as string | string[];
      }

      if (Array.isArray(animations)) {
        let animationToPlay: string;

        // Plays a different animation, if the one selected is the same animation played last time.
        do {
          animationToPlay = Zen.ArrayUtilities.getRandomElement(animations);
        } while (
          alias.allowRepeats === false &&
          animations.length > 1 &&
          Utilities.exists(alias.lastAnimationPlayed) &&
          animationToPlay === alias.lastAnimationPlayed
        );

        return animationToPlay;
      } else {
        return animations;
      }
    }

    /**
     * Gets an skin name from those configured under the given alias
     * @param alias The alias to draw from
     */
    public getSkinFromAlias(alias: ISpineAnimationAlias): string {
      if (Array.isArray(alias.skinName)) {
        return Zen.ArrayUtilities.getRandomElement(alias.skinName);
      } else {
        return alias.skinName;
      }
    }

    /**
     * Returns true if the animation named in the value of animationName exists in the underlying spine object
     * @param animationName The name of the animation to search for
     */
    public hasAnimation(animationName: string): boolean {
      if (this._animation !== undefined) {
        return this._animation.hasAnimation(animationName);
      }

      // It's not even a valid question if we get here so return undefined
      zenDiagnostics.warn(
        "WARNING: An attempt to check for the presence of a named animation in a " +
          "component lacking a valid spine animation adapter.",
        this,
      );
      return undefined;
    }

    /**
     * Returns true if the animation sequence named in the value of animationSequenceName exists in this component
     * @param animationSequenceName The name of the sequence to search for
     */
    public hasAnimationSequence(animationSequenceName: string): boolean {
      if (this._animation !== undefined) {
        for (const sequence of this._animationSequences) {
          if (sequence.name === animationSequenceName) {
            return true;
          }
        }

        return false;
      }

      // It's not even a valid question if we get here so return undefined
      zenDiagnostics.warn(
        "WARNING: An attempt to check for the presence of a named animation sequence in a " +
          "component lacking a valid Spine animation adapter.",
        this,
      );
      return undefined;
    }

    /**
     * Sets the animation mixing using the names of animations from and to with a time duration in seconds
     * @param fromName the name of the animation to mix from
     * @param toName the name of the animation to mix (transition) to
     * @param duration number representing seconds
     */
    public setMix(fromName: string, toName: string, duration: number): void {
      if (this._animation !== undefined) {
        this._animation.setMix(fromName, toName, duration);
      } else {
        // Do nothing if there is no _animation but log a warning
        zenDiagnostics.warn(
          "WARNING: Attempt to setMix on a SpineAnimationComponent that has no valid underlying SpineAnimation",
          this,
        );
      }
    }

    /**
     * Returns the root bone of the animation skeleton. (returns undefined if bone not present)
     */
    public getRootBone(): ISpineBone {
      let bone: ISpineBone;
      if (this._animation !== undefined) {
        bone = this._animation.getRootBone();
      }

      return bone;
    }

    /**
     * Finds the given bone in this animation's skeleton.
     * @param name The bone name to find.
     */
    public findBone(name: string): ISpineBone {
      let bone: ISpineBone;
      if (this._animation !== undefined) {
        bone = this._animation.findBone(name);
      }

      return bone;
    }

    /**
     * Retrieves the transformation for a given attachment in the current spine sequence.
     * @param attach The name of the attachment to query.
     */
    public getAttachmentTransform(attach: string): Zen.AlphaTransform {
      if (this._animation !== undefined) {
        return this._animation.getAttachmentTransform(attach);
      }
      return undefined;
    }

    /**
     * Clears both onComplete and onSetComplete function callbacks
     */
    public clearAllCallbacks(): void {
      this.clearOnCompleteCallbacks();
      this.clearOnSequenceCompleteCallbacks();
    }

    /**
     * Clears all onComplete function callbacks
     */
    public clearOnCompleteCallbacks(): void {
      this._onCompleteCallbacks = {};
    }

    /**
     * Clears all onSequenceComplete function callbacks
     */
    public clearOnSequenceCompleteCallbacks(): void {
      this._onSequenceCompleteCallbacks = [];
    }

    /**
     * Pauses the animation's update loop.
     * If not animating anything, call this to improve on Spine performance.
     */
    public pause(): void {
      if (
        this._animation &&
        RenderManager.getSpineGlobalAutoUpdate() === true
      ) {
        this._animation.autoUpdate = false;
      }
      this._isPaused = true;
    }

    /**
     * Resumes the animation's update loop.
     */
    public resume(): void {
      if (
        this._animation &&
        RenderManager.getSpineGlobalAutoUpdate() === true
      ) {
        this._animation.autoUpdate = true;
      }
      this._isPaused = false;
    }

    /**
     * Performs load operations on this component.
     */
    public load(): void {
      if (!this._isLoaded) {
        let config = this._config as SpineAnimationComponentConfig;

        // Remember base assets for future orientation swaps
        this._baseAssetName = config.assetName;
        if (config.secondaryAssets !== undefined) {
          this._baseSecondaryAssets = this.cloneSecondaryAssets(
            config.secondaryAssets,
          );
        } else {
          this._baseSecondaryAssets = undefined;
        }
        // Snapshot base transform for orientation resets
        this._baseTransform = ObjectUtilities.clone(config.transform);

        // Check device overrides for mobile portrait orientation during initial load
        if (DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE) {
          const deviceInfo = DeviceCapabilities.getDeviceInformation();
          if (
            deviceInfo.orientation === Orientation.PORTRAIT &&
            config.deviceOverrides !== undefined &&
            config.deviceOverrides.mobile !== undefined &&
            config.deviceOverrides.mobile.portrait !== undefined
          ) {
            const portraitConfig = config.deviceOverrides.mobile.portrait;
            const portraitAssetName =
              portraitConfig.assetName ?? config.assetName;
            if (
              portraitAssetName !== undefined &&
              AssetManager.isAssetLoaded(portraitAssetName)
            ) {
              // Use mobile portrait asset if available
              this._assetName = portraitAssetName;
              // Update secondary assets if provided
              if (portraitConfig.secondaryAssets !== undefined) {
                config.secondaryAssets = this.cloneSecondaryAssetsFromJson(
                  portraitConfig.secondaryAssets,
                );
              } else if (this._baseSecondaryAssets !== undefined) {
                config.secondaryAssets = this.cloneSecondaryAssets(
                  this._baseSecondaryAssets,
                );
              }
            }
          }
        }

        // Check if any secondary asset has already loaded by this point.
        let secondaryLoaded: boolean = false;
        if (config.secondaryAssets !== undefined) {
          // Loop from the back so we find the best available asset.
          for (
            let index = config.secondaryAssets.length - 1;
            index >= 0;
            index--
          ) {
            const secondaryAssetConfig = config.secondaryAssets[index];

            // Not loaded. Try the next.
            if (!AssetManager.isAssetLoaded(secondaryAssetConfig.assetName)) {
              continue;
            }

            // We found a loaded asset. Go straight to this instead of using the primary asset.
            this._assetName = secondaryAssetConfig.assetName;
            secondaryLoaded = true;
            this._currentAssetIndex = index;
            this._availableLoadedAssetIndex = index;
            break;
          }
        }

        if (!this._assetName) {
          zenDiagnostics.log(
            "SpineAnimationComponent::load -- assetName is NULL",
          );
          zenDiagnostics.log(this);
        }

        // Try to load the spine asset data from the asset manager
        let asset: any = AssetManager.getAsset(this._assetName);
        if (!asset) {
          zenDiagnostics.error(
            "ERROR: spine asset not found: " + this._assetName,
          );
          return;
        }

        // If there is no current animation ID, try to pull one from config.
        // This can happen when assets already within game are reloaded, like for secondary load.
        if (
          this._animationId === undefined &&
          this._animationSequenceId === undefined
        ) {
          // Directly copy the config across. If both are still undefined, it will error below.
          this.setAnimationId(config.animationId);
          this._animationSequenceId = config.animationSequenceId;
        }

        // The animationId field can either be the name of a specific animation or an animation set. We'll
        // prioritize specific ones by seeing if the specific animation exists in the asset data. If we don't
        // find it here we'll instead try to find an animation set with that name.
        let foundAnimation: boolean = false;
        for (const animation of asset.assetData.animations) {
          if (animation.name === this.animationId) {
            foundAnimation = true;
            break;
          }
        }

        // Try to set if there's an animation sequence with the name of the configured animation ID if we couldn't
        // find a basic animation with the configured ID as its name.
        let sequenceToPlay: ISpineAnimationSequence;
        if (!foundAnimation) {
          for (const sequence of this._animationSequences) {
            if (
              (this._animationId === sequence.name ||
                this._animationSequenceId === sequence.name) &&
              sequence.sequenceEntries.length > 0
            ) {
              sequenceToPlay = sequence;
              break;
            }
          }
        }

        // Fallback to trying to find an alias if there was no animation or sequence matching the animationId.
        let aliasToPlay: ISpineAnimationAlias;
        if (!foundAnimation && sequenceToPlay === undefined) {
          for (const alias of this._animationAliases) {
            if (
              this._animationId === alias.aliasName &&
              alias.animationName !== undefined
            ) {
              aliasToPlay = alias;
              break;
            }
          }
        }

        // If we had an animation sequence with the name of the configured animation ID, we should play that anim
        // sequence immediately instead of treating the ID as a singular animation.
        if (foundAnimation) {
          // Treat it  as a singular animation ID and configure normally.
          this._animation = RenderManager.createAdapterObject<ISpineAnimation>(
            AdapterObjectType.SPINE_ANIMATION,
            asset,
            this.animationId,
            this._loop,
            this._timeScale,
          );

          this.setDisplayObject(this._animation);

          // We didn't find an animation with the configured name, so check if we found an animation set.
        } else if (sequenceToPlay !== undefined) {
          // Find the first animation in the sequence
          let firstAnimation: ISpineSequenceEntryConfig;
          for (const sequenceEntry of sequenceToPlay.sequenceEntries) {
            if (sequenceEntry.type === SequenceEntryType.ANIMATION) {
              firstAnimation = sequenceEntry;
              break;
            }
          }

          if (firstAnimation === undefined) {
            zenDiagnostics.error(
              "No initial animation found for ID " +
                this.animationId +
                " or sequence ID " +
                this.animationSequenceId +
                " on animator " +
                this.name,
            );
            return;
          }

          // Set the initial state using the first animation found. This will not actually be played like this.
          this._animation = RenderManager.createAdapterObject<ISpineAnimation>(
            AdapterObjectType.SPINE_ANIMATION,
            asset,
            firstAnimation.animationName,
            firstAnimation.loop,
            this._timeScale,
          );

          this.setDisplayObject(this._animation);

          // Start the sequence if set to autoplay
          if (this._autoPlay) {
            this.queueAnimationSequence(sequenceToPlay);
          }

          // Try to play the found alias.
        } else if (aliasToPlay !== undefined) {
          const animationToPlay = this.getAnimationFromAlias(aliasToPlay);
          this._animation = RenderManager.createAdapterObject<ISpineAnimation>(
            AdapterObjectType.SPINE_ANIMATION,
            asset,
            animationToPlay,
            aliasToPlay.loop,
            this._timeScale,
          );

          this.setDisplayObject(this._animation);

          // Start the alias if set to autoplay
          if (this._autoPlay) {
            this.findAndPlay(aliasToPlay.aliasName);
          }

          // There was no animation OR animation set with the configured name. We cannot set up this animator.
        } else {
          throw new Error(
            `SpineAnimationComponent ${this.name} was configured ` +
              `with ID ${this.animationId} and sequence ID ${this._animationSequenceId}` +
              ` but no animation or animation sequence with either name exists on this Spine component.`,
          );
        }

        this.validateComponent();

        // Register all the blend targets as specified in the config.
        // They are persistent for the lifetime of the ISpineAnimation
        for (const blendTarget of this._typedConfig.blendTargets) {
          this.setMix(
            blendTarget.fromAnimationName,
            blendTarget.toAnimationName,
            blendTarget.duration,
          );
        }

        if (!(this._displayObject.transform instanceof AlphaTransform)) {
          let t = new AlphaTransform();
          t.copyFrom(this._displayObject.transform);
          this._displayObject.transform = t;
        }

        // If secondary is loaded and configured to have a secondary asset skin, set it.
        // Otherwise, use the default skin.
        if (
          secondaryLoaded &&
          this._typedConfig.secondaryAssets !== undefined &&
          this._typedConfig.secondaryAssets[this._currentAssetIndex]?.skin !==
            undefined
        ) {
          this._animation.skin =
            this._typedConfig.secondaryAssets[this._currentAssetIndex].skin;
        } else if (this._skin !== undefined) {
          this._animation.skin = this._skin;
        }

        // Testing for explicit null or NaN value or a string that isn't a number (just in case it made it in)
        if (!isNaN(Number(this._timeScale))) {
          this._animation.timeScale = this._timeScale;
        } else {
          this._timeScale = this._animation.timeScale;
        }

        // A custom SpineEventHandler (or derivative) *could* be created and added when a level or object is done manually
        // so we need to account for that...
        if (this._listener !== undefined) {
          this._animation.setEventHandler(this._listener);
        } else {
          // ...otherwise setup a default spine event handler that causes spine events to post messages.
          // if this behavior is to be overridden by another object, it should be done through
          let eventHandler =
            RenderManager.createAdapterObject<ISpineEventHandler>(
              AdapterObjectType.SPINE_EVENT_HANDLER,
              this,
            );
          this._animation.setEventHandler(eventHandler);
        }

        super.load();

        SpineAnimationStatisticManager.loadedObjectCount++;

        if (this._autoPlay) {
          this._animation.play();
        }

        // If we have configured secondary assets, but haven't loaded them yet, set up listeners for the load.
        if (
          config.secondaryAssets !== undefined &&
          this._currentAssetIndex !==
            this._typedConfig.secondaryAssets.length - 1
        ) {
          for (
            let index = this._currentAssetIndex + 1;
            index < this._typedConfig.secondaryAssets.length;
            index++
          ) {
            const assetConfig: SpineSecondaryAssetConfig =
              this._typedConfig.secondaryAssets[index];

            if (AssetManager.isAssetLoaded(assetConfig.assetName)) {
              this.onSecondaryAssetLoaded(undefined);
            } else if (assetConfig.messages !== undefined) {
              this.subscribeAll(
                assetConfig.messages,
                this.onSecondaryAssetLoaded.bind(this),
              );
            }
          }
        }
      }
    }

    /**
     * Performs unload operations on this component
     */
    public unload(): void {
      if (this._isLoaded) {
        SpineAnimationStatisticManager.loadedObjectCount--;
        if (this._animation !== undefined) {
          if (this.gameObject && this.gameObject.container) {
            try {
              const childIndex = this.gameObject.container.getChildIndex(
                this._animation,
              );
              if (childIndex >= 0) {
                this.gameObject.container.removeChild(this._animation);
              }
            } catch (e) {
              // If not in container, ignore
            }
          }
          this._animation.destroy();
          this._animation = undefined;
          this._displayObject = undefined;
        }
        super.unload();
      }
      super.unload();
    }

    /**
     * Clone an array of secondary asset configs (already parsed).
     */
    private cloneSecondaryAssets(
      configs: SpineSecondaryAssetConfig[],
    ): SpineSecondaryAssetConfig[] {
      if (configs === undefined) {
        return undefined;
      }
      const cloned: SpineSecondaryAssetConfig[] = [];
      for (const cfg of configs) {
        const c = new SpineSecondaryAssetConfig();
        c.populateFromJson(cfg);
        cloned.push(c);
      }
      return cloned;
    }

    /**
     * Clone secondary asset configs provided as raw JSON.
     */
    private cloneSecondaryAssetsFromJson(
      configs: any[],
    ): SpineSecondaryAssetConfig[] {
      if (configs === undefined) {
        return undefined;
      }
      const cloned: SpineSecondaryAssetConfig[] = [];
      for (const cfg of configs) {
        const c = new SpineSecondaryAssetConfig();
        c.populateFromJson(cfg);
        cloned.push(c);
      }
      return cloned;
    }

    /**
     * Performs logic which must be run before the first update on this entity.
     */
    public preupdate(): void {
      super.preupdate();

      // Subscribe to all configured messages
      for (const message of this._resetMessages) {
        this.subscribe(message, this.onAnimationReset.bind(this));
      }

      if (this._skinChangeMessages !== undefined) {
        for (const message of Object.keys(this._skinChangeMessages)) {
          this.subscribe(message, this.onSkinChange.bind(this));
        }
      }
      this.subscribeToAllPlayMessages();
    }

    /**
     * Performs update routines on this component.
     * @param dt The delta time in milliseconds since the last frame.
     */
    public update(dt: number): void {
      // If a better secondary asset has become available, swap to it.
      if (this._currentAssetIndex < this._availableLoadedAssetIndex) {
        if (this._secondarySwapCountdown === 0) {
          this.swapToSecondaryAsset();
        } else if (this._secondarySwapCountdown > 0) {
          this._secondarySwapCountdown--;
        }
      }

      super.update(dt);

      if (
        RenderManager.getSpineGlobalAutoUpdate() ||
        this._animation === undefined
      ) {
        return;
      }

      if (this.isActive && this.isVisible && !this._isPaused) {
        this._animation.advance(dt);
      }

      // If we have any pending track completions, call those now.
      if (this._tracksPendingCompletion.length > 0) {
        this.callPendingCompletions();
      }
    }

    /**
     * Clones this component, standing it up with a fresh instance of it using the same configuration.
     */
    public clone(): SpineAnimationComponent {
      let cloneObj = new SpineAnimationComponent(
        this._config as SpineAnimationComponentConfig,
      );
      cloneObj.cloneFrom(this);
      return cloneObj;
    }

    /**
     * Attaches a named attachment to a named slot in the underlying spine adapter.
     * For example: You can use this to mix and match heads and bodies from different skins
     * @param slotName the name of the slot to which an attachment is to be set
     * @param attachmentName the name of the attachment to be attached to the slot
     */
    public setAttachment(slotName: string, attachmentName: string): void {
      if (!this._animation) {
        throw new Error(
          "ERROR: SpineAnimationComponent::setAttachment() attempted attachment set on an undefined animation adapter.",
        );
      }
      this._animation.setAttachment(slotName, attachmentName);
    }

    /**
     * Swap to the secondary asset
     */
    protected swapToSecondaryAsset(): void {
      // If there is no new asset to switch to, bail.
      if (this._availableLoadedAssetIndex <= this._currentAssetIndex) {
        this._secondarySwapCountdown = -1;
        return;
      }

      const assetConfig: SpineSecondaryAssetConfig =
        this._typedConfig.secondaryAssets[this._availableLoadedAssetIndex];

      // If this doesn't pass the conditions to switch, bail.
      if (!assetConfig.switchConditions.evaluate()) {
        return;
      }

      // Get the newly loaded asset.
      let asset: any = AssetManager.getAsset(assetConfig.assetName);
      if (!asset) {
        zenDiagnostics.error(
          "ERROR: Spine asset not loaded: " + assetConfig.assetName,
        );
        return;
      }

      this._currentAssetIndex = this._availableLoadedAssetIndex;
      this._secondarySwapCountdown = -1;

      // Save child index of initial asset, which will be re-used for the secondary asset
      let childIndex: number;
      if (this.gameObject !== undefined && this._displayObject !== undefined) {
        childIndex = this.gameObject.container.getChildIndex(
          this._displayObject,
        );
      }

      // Store the previous AlphaTransform just incase the object has been modified previously
      let previousTransform: AlphaTransform;
      if (this.transform !== undefined) {
        previousTransform = this.transform.clone();
      }

      // Reload the associated Spine asset, saving then restoring the current animation state.
      // TODO: Disabled the more expansive version of this refresh while it is currently bugged. We'll see if we need it. ~JK
      // const trackEntries: ITrackEntry[] = this._animation.getTrackEntries();
      const trackEntries = this._animation.getTrackInfo();
      this.unload();
      this._assetName = assetConfig.assetName;
      this.load();
      // this._animation.setTrackEntries( trackEntries );
      this.refreshAllAnimations(trackEntries);

      // Set the child index saved from the initial asset
      if (this.gameObject !== undefined && childIndex !== undefined) {
        this.gameObject.container.setChildIndex(
          this._displayObject,
          childIndex,
        );
      }

      // Update the transform to match the previous transform of the object.
      if (this.transform !== undefined && previousTransform !== undefined) {
        this.transform = previousTransform.clone();
      }

      // Play animation if configured to do so when secondary asset is loaded
      let animationId: string = assetConfig.animationId ?? this._animationId;
      if (assetConfig.autoPlayOnLoad) {
        this.findAndPlay(animationId, this._loop);
      }

      // Post the messages that we just switched to this asset.
      Message.postPackages(assetConfig.switchMessages);

      // Do an initial update
      this._animation.advance(0);
    }

    /**
     * Sets the animation identifier.
     */
    private setAnimationId(value: string) {
      if (this._animation !== undefined) {
        this._animation.animationId = value;
      }
      this._animationId = value;
    }

    /**
     * Subscribes to all play messages for all available sequences
     */
    private subscribeToAllPlayMessages(): void {
      for (const sequence of this._animationSequences) {
        if (
          sequence.playMessages !== undefined &&
          sequence.playMessages.length > 0
        ) {
          this.subscribeToPlayMessages(sequence.playMessages, sequence.name);
        }
      }

      for (const alias of this._animationAliases) {
        if (alias.playMessages !== undefined && alias.playMessages.length > 0) {
          this.subscribeToPlayMessages(alias.playMessages, alias.aliasName);
        }
      }
    }

    /**
     * Subscribes the playing of the given animation to all given messages
     * @param messages The messages to subscribe to
     * @param animationId The animation to play
     */
    private subscribeToPlayMessages(
      messages: string[],
      animationId: string,
    ): void {
      for (const message of messages) {
        this.subscribe(message, this.onPlayMessage.bind(this, animationId));
      }
    }

    /**
     * The callback for receiving a play message.
     * @param animationId The animation identifier to play.
     * @param message The message that triggered an animation to play.
     */
    private onPlayMessage(animationId: string, message: IMessage): boolean {
      this._lastPlayContext = message.parcel;
      this.findAndPlay(animationId);
      return true;
    }

    /**
     * Subscribes to all skip messages for all available sequences
     */
    private subscribeToSkipMessages(): void {
      if (
        this._currentSequenceConfig &&
        this._currentSequenceConfig.skipMessages !== undefined
      ) {
        for (const message of this._currentSequenceConfig.skipMessages) {
          this.subscribe(message, this.onSkipMessage.bind(this));
        }
      }
    }

    /**
     * The callback for receiving a skip message
     * @param message The message that called this
     */
    private onSkipMessage(message: IMessage): boolean {
      // Skip all tracks of the current sequence
      for (const key of Object.keys(this._currentSequence)) {
        this._currentSequence[key].skip();
      }

      // Clear the current sequence
      this._currentSequence = {};

      // Call the completion
      this.onSequenceComplete();

      // Clear all skip messages
      this.unsubscribeFromSkipMessages();

      // Clear the config. This must happen after clearing skip messages.
      this._currentSequenceConfig = undefined;
      return true;
    }

    /**
     * Unsubscribe from all current skip messages
     */
    private unsubscribeFromSkipMessages(): void {
      // The messages to clear are grabbed from the current sequence config
      if (
        this._currentSequenceConfig &&
        this._currentSequenceConfig.skipMessages !== undefined
      ) {
        for (const message of this._currentSequenceConfig.skipMessages) {
          this.unsubscribe(message);
        }
      }
    }

    /**
     * Subscribes to all loop break messages for all available sequences
     */
    private subscribeToLoopBreakMessages(): void {
      if (
        this._currentSequenceConfig &&
        this._currentSequenceConfig.loopBreakMessages !== undefined
      ) {
        for (const message of this._currentSequenceConfig.loopBreakMessages) {
          this.subscribe(message, this.onLoopBreakMessage.bind(this));
        }
      }
    }

    /**
     * The callback for receiving a loop break message
     * @param message The message that called this
     */
    private onLoopBreakMessage(message: IMessage): boolean {
      // This flag will be checked when this would otherwise loop, to break it
      this._breakThisLoop = true;

      // Once the loop is broken, we need not listen further
      this.unsubscribeFromLoopBreakMessages();
      return true;
    }

    /**
     * Unsubscribe from all current loop break messages
     */
    private unsubscribeFromLoopBreakMessages(): void {
      // The messages to clear are grabbed from the current sequence config
      if (
        this._currentSequenceConfig &&
        this._currentSequenceConfig.loopBreakMessages !== undefined
      ) {
        for (const message of this._currentSequenceConfig.loopBreakMessages) {
          this.unsubscribe(message);
        }
      }
    }

    /**
     * Will be called when the entirety of the current sequence has completed
     * It will post a message of the form zenId:spine_sequence_complete
     */
    private onSequenceComplete(): void {
      // Call the saved onSequenceCompleteCallbacks
      if (
        this._onSequenceCompleteCallbacks !== undefined &&
        this._onSequenceCompleteCallbacks.length > 0
      ) {
        // Some of these callbacks may then subscribe to the completion of this sequence for the next sequence
        // We have to make sure not to call any new callbacks
        let currentLength: number = this._onSequenceCompleteCallbacks.length;
        for (let index = 0; index < currentLength; index++) {
          this._onSequenceCompleteCallbacks[index]();
        }
        this._onSequenceCompleteCallbacks.splice(0, currentLength);
      }

      this._animationSequenceId = undefined;
    }

    /**
     * Queues all entries within the given animation sequence and executes it
     * @param sequence The sequence to be queued and run
     */
    private queueAnimationSequence(sequence: ISpineAnimationSequence): void {
      // Store the config for this sequence
      this._currentSequenceConfig = sequence;

      // Set the skin
      if (sequence.skin !== undefined) {
        this.skin = sequence.skin;
      }

      // Prep sequence entries.
      let sequenceEntries: ISpineSequenceEntryConfig[] = [];

      // Clone and perform string replacement on entries if doComplexParsing is enabled on the sequence.
      if (sequence.doComplexParsing) {
        sequenceEntries = ArrayUtilities.clone(sequence.sequenceEntries);
        ObjectUtilities.replaceComplexStrings(
          sequenceEntries,
          this._lastPlayContext,
        );
      } else {
        sequenceEntries = sequence.sequenceEntries;
      }

      // Queue parsed entries.
      for (const sequenceEntry of sequenceEntries) {
        // Default to track 0 if one isn't defined.
        if (sequenceEntry.trackIndex === undefined) {
          sequenceEntry.trackIndex = 0;
        }

        const trackIndex = NumberUtilities.parseInt(
          sequenceEntry.trackIndex,
          10,
          true,
        );

        // Make sure we have a queue available on the given track.
        this.ensureQueueAvailability(trackIndex);

        // If it's configured to wait for another track, we must add an internal message to communicate across these tracks
        if (
          sequenceEntry.waitForTrack !== undefined &&
          sequenceEntry.waitForTrack !== trackIndex
        ) {
          let trackBridgeMessage: string =
            this.name +
            "_waitForTrack_" +
            DataManager.getValue<number>(Zen.Data.Engine.UNIQUE_NUMBER);
          this.ensureQueueAvailability(sequenceEntry.waitForTrack);
          this.queueMessagePost(sequenceEntry.waitForTrack, [
            trackBridgeMessage,
          ]);
          this.queueMessageListen(trackIndex, [trackBridgeMessage]);
        }

        switch (sequenceEntry.type) {
          case SequenceEntryType.ANIMATION:
            let animationSequence: ISpineAnimationSequence =
              ArrayUtilities.getNamedElement(
                this._animationSequences,
                sequenceEntry.animationName,
              ) as ISpineAnimationSequence;

            // If this entry represents an animation sequence, queue it up.
            if (animationSequence) {
              // If this animation sequence is set to have its conditionals checked and they are evaluated to be true
              // OR if the conditions should NOT be checked, then play the animation sequence.
              if (
                (sequenceEntry.ignoreConditionals ?? false) ||
                (animationSequence.playConditions?.evaluate() ?? true)
              ) {
                this.queueAnimationSequence(
                  ArrayUtilities.getNamedElement(
                    this._animationSequences,
                    sequenceEntry.animationName,
                  ) as ISpineAnimationSequence,
                );
              }

              // Otherwise queue it as a normal animation.
            } else {
              this.queueAnimation(sequenceEntry);
            }
            break;
          case SequenceEntryType.TIMER:
            this.queueTimer(sequenceEntry);
            break;
          case SequenceEntryType.TWEEN:
            this.queueTween(sequenceEntry);
            break;
          case SequenceEntryType.MESSAGE_POST:
            this.queueMessagePost(trackIndex, sequenceEntry.messages);
            break;
          case SequenceEntryType.MESSAGE_LISTEN:
            this.queueMessageListen(
              trackIndex,
              sequenceEntry.messages as string[],
            );
            break;
          case SequenceEntryType.SET_PROPERTIES:
            this.queueSetProperties(sequenceEntry);
            break;
          case SequenceEntryType.CLEAR_SEQUENCE:
            this.clearSequence(trackIndex);
            this._currentSequenceConfig = sequence;
            break;
          case SequenceEntryType.CLEAR:
            this.queueClear(sequenceEntry);
            break;
          case SequenceEntryType.CLEAR_ALL:
            this.queueClearAll(sequenceEntry);
            break;
          case SequenceEntryType.RESET:
            this.queueReset(sequenceEntry);
            break;
          case SequenceEntryType.RESET_POSE:
            this.queueResetPose(sequenceEntry);
            break;
          default:
            zenDiagnostics.warn(
              "Animation sequence entry queued with no entry type configured in sequence " +
                sequence.name +
                ". Skipping entry.",
            );
            break;
        }
      }

      // Add a completion callback on each track
      for (const key of Object.keys(this._currentSequence)) {
        let queue: ActionQueue = this._currentSequence[key];
        queue.add(
          new CallbackAction(this.completeQueue.bind(this, Number(key))),
        );
      }

      // Subscribe to skip messages
      if (
        this._currentSequenceConfig.skipMessages !== undefined &&
        this._currentSequenceConfig.skipMessages.length > 0
      ) {
        this.subscribeToSkipMessages();
      }

      // Subscribe to loop break messages
      if (
        this._currentSequenceConfig.loopBreakMessages !== undefined &&
        this._currentSequenceConfig.loopBreakMessages.length > 0
      ) {
        this.subscribeToLoopBreakMessages();
      }

      // Execute all tracks
      for (const key of Object.keys(this._currentSequence)) {
        let queue: ActionQueue = this._currentSequence[key];
        queue.execute();
      }
    }

    /**
     * Clear the sequence queue responsible for a specific track.
     * @param trackIndex The track queue to blow away
     */
    private clearSequence(trackIndex: number): void {
      this._currentSequence[trackIndex].skip();
      this.completeQueue(trackIndex);

      // Remove any callbacks tied to the track being cleared
      this._onCompleteCallbacks[trackIndex] = [];

      // Remove the track from the pending completion list, if applicable
      const matchIndex = this._tracksPendingCompletion.indexOf(trackIndex);
      if (matchIndex >= 0) {
        this._tracksPendingCompletion.splice(matchIndex, 1);
      }
    }

    /**
     * Called to handle the completion of a track queue
     * @param trackIndex The track that completed
     */
    private completeQueue(trackIndex: number): void {
      const trackQueue: ActionQueue = this._currentSequence[trackIndex];

      // If this is no longer the completion point of this track, bail.
      // This can happen if multiple sequences were queued without allowing the prior to complete first. (valid use case)
      if (trackQueue.actionIndex !== trackQueue.actionEntries.length - 1) {
        return;
      }

      // Delete the completed track from the collection
      trackQueue.clear();
      delete this._currentSequence[trackIndex];

      // If we have no tracks left, the sequence is complete
      if (Object.keys(this._currentSequence).length === 0) {
        // Call complete
        this.onSequenceComplete();

        // Unsub from all messages
        this.unsubscribeFromSkipMessages();
        this.unsubscribeFromLoopBreakMessages();

        // If we're set to loop, queue the whole thing up again
        if (
          this._currentSequenceConfig &&
          this._currentSequenceConfig.loop === true &&
          !this._breakThisLoop
        ) {
          this.queueAnimationSequence(this._currentSequenceConfig);
        } else {
          // Otherwise clear the saved config too
          this._currentSequenceConfig = undefined;
          this._breakThisLoop = false;
        }
      }
    }

    /**
     * Queue an animation in the sequence
     * @param sequenceEntry The sequence entry to queue
     */
    private queueAnimation(sequenceEntry: ISpineSequenceEntryConfig): void {
      // Animation entries must have an animationName
      if (sequenceEntry.animationName === undefined) {
        zenDiagnostics.error(
          "Animation queued in sequence with no animationName.",
        );
        return;
      }

      const trackIndex = NumberUtilities.parseInt(
        sequenceEntry.trackIndex,
        10,
        true,
      );

      // First queue any messages to play at the start
      if (
        sequenceEntry.messagesOnStart !== undefined &&
        sequenceEntry.messagesOnStart.length > 0
      ) {
        this.queueMessagePost(trackIndex, sequenceEntry.messagesOnStart);
      }

      // Queue the animation
      this._currentSequence[trackIndex].add(
        new SpineAnimationAction(
          this,
          sequenceEntry.animationName,
          sequenceEntry.loop,
          sequenceEntry.skin,
          trackIndex,
        ),
      );

      // Queue any messages that play on completion
      if (
        sequenceEntry.messagesOnCompletion !== undefined &&
        sequenceEntry.messagesOnCompletion.length > 0
      ) {
        this.queueMessagePost(trackIndex, sequenceEntry.messagesOnCompletion);
      }
    }

    /**
     * Queue a delay timer in the sequence
     * @param sequenceEntry The sequence entry to queue
     */
    private queueTimer(sequenceEntry: ISpineSequenceEntryConfig): void {
      if (sequenceEntry.duration !== undefined && sequenceEntry.duration > 0) {
        const trackIndex = NumberUtilities.parseInt(
          sequenceEntry.trackIndex,
          10,
          true,
        );
        const trackQueue: ActionQueue = this._currentSequence[trackIndex];
        let timerName =
          this.uniqueName +
          "_" +
          trackQueue.name +
          ":" +
          trackQueue.actionEntries.length;
        this._currentSequence[trackIndex].add(
          new TimerSecondsAction(
            "SpineAnimationSequenceTimer_" + timerName,
            sequenceEntry.duration,
          ),
        );
      } else {
        zenDiagnostics.error("Timer queued in sequence with no duration.");
      }
    }

    /**
     * Queue a tween animation in the sequence
     * @param sequenceEntry The sequence entry to queue
     */
    private queueTween(sequenceEntry: ISpineSequenceEntryConfig): void {
      if (
        sequenceEntry.duration !== undefined &&
        sequenceEntry.duration > 0 &&
        sequenceEntry.tweenTo !== undefined
      ) {
        const trackIndex = NumberUtilities.parseInt(
          sequenceEntry.trackIndex,
          10,
          true,
        );
        this._currentSequence[trackIndex].add(
          new TweenToAction(
            this,
            sequenceEntry.duration,
            sequenceEntry.tweenTo,
          ),
        );
      } else {
        zenDiagnostics.error(
          "Tween queued in sequence with no duration or tweenTo options.",
        );
      }
    }

    /**
     * Queue a message listener in the sequence
     * @param trackIndex The track to queue on
     * @param messageCodes The messages to listen for
     */
    private queueMessageListen(
      trackIndex: number,
      messageCodes: string[],
    ): void {
      if (Utilities.exists(messageCodes) && messageCodes.length > 0) {
        this._currentSequence[trackIndex].add(
          new MessageListenAction(messageCodes),
        );
      } else {
        zenDiagnostics.error(
          "Message listener queued in sequence with no messageCodes.",
        );
      }
    }

    /**
     * Queue a message post in the sequence
     * @param trackIndex The track to queue on
     * @param messageCodes The messages to post
     */
    // tslint:disable-next-line: array-type
    private queueMessagePost(
      trackIndex: number,
      messageCodes: Array<string | MessagePackage>,
    ): void {
      if (Utilities.exists(messageCodes) && messageCodes.length > 0) {
        for (let messagePackage of messageCodes) {
          if (typeof messagePackage === "string") {
            this._currentSequence[trackIndex].add(
              new MessagePostAction(
                messagePackage as string,
                this,
                true,
                undefined,
                true,
              ),
            );
          } else if (messagePackage.code !== undefined) {
            if (messagePackage.postType === undefined) {
              messagePackage.postType = MessagePostType.POST_PRIORITY;
            }
            this._currentSequence[trackIndex].add(
              new MessagePackagePostAction(messagePackage, this),
            );
          } else {
            zenDiagnostics.warn(
              "SpineAnimationComponent.queueMessagePost: Unknown package",
              messagePackage,
            );
          }
        }
      } else {
        zenDiagnostics.error(
          "Message post queued in sequence with no messageCodes.",
        );
      }
    }

    /**
     * Queue a properties update in the sequence.
     * NOTE: this hard cuts
     * @param sequenceEntry The sequence entry to queue
     */
    private queueSetProperties(sequenceEntry: ISpineSequenceEntryConfig): void {
      if (sequenceEntry.properties !== undefined) {
        const trackIndex = NumberUtilities.parseInt(
          sequenceEntry.trackIndex,
          10,
          true,
        );
        this._currentSequence[trackIndex].add(
          new CallbackAction(
            this.setProperties.bind(this, sequenceEntry.properties),
          ),
        );
      } else {
        zenDiagnostics.error(
          "Set properties queued in sequence with no properties configured.",
        );
      }
    }

    /**
     * Queue a track clearance in the sequence.
     * @param sequenceEntry The sequence entry to queue
     */
    private queueClear(sequenceEntry: ISpineSequenceEntryConfig): void {
      const trackIndex = NumberUtilities.parseInt(
        sequenceEntry.trackIndex,
        10,
        true,
      );
      this._currentSequence[trackIndex].add(
        new CallbackAction(
          this._animation.clearTrack.bind(this._animation, trackIndex),
        ),
      );
    }

    /**
     * Queue clearance of all tracks in the sequence.
     * @param sequenceEntry The sequence entry to queue
     */
    private queueClearAll(sequenceEntry: ISpineSequenceEntryConfig): void {
      const trackIndex = NumberUtilities.parseInt(
        sequenceEntry.trackIndex,
        10,
        true,
      );
      this._currentSequence[trackIndex].add(
        new CallbackAction(
          this._animation.clearAllTracks.bind(this._animation),
        ),
      );
    }

    /**
     * Queue a full reset of the animator to setup pose
     * @param sequenceEntry The sequence entry to queue
     */
    private queueReset(sequenceEntry: ISpineSequenceEntryConfig): void {
      const trackIndex = NumberUtilities.parseInt(
        sequenceEntry.trackIndex,
        10,
        true,
      );
      this._currentSequence[trackIndex].add(
        new CallbackAction(this._animation.reset.bind(this._animation)),
      );
    }

    /**
     * Queue a reset of the animator's skeleton pose
     * @param sequenceEntry The sequence entry to queue
     */
    private queueResetPose(sequenceEntry: ISpineSequenceEntryConfig): void {
      const trackIndex = NumberUtilities.parseInt(
        sequenceEntry.trackIndex,
        10,
        true,
      );
      this._currentSequence[trackIndex].add(
        new CallbackAction(this._animation.resetPose.bind(this._animation)),
      );
    }

    /**
     * Ensure that an action queue is available for the given track
     * @param trackIndex The track to check
     */
    private ensureQueueAvailability(trackIndex: number): void {
      // Create one if none is there
      if (this._currentSequence[trackIndex] === undefined) {
        this._currentSequence[trackIndex] = new ActionQueue(
          this.name + "_" + trackIndex,
        );
      }
    }

    /**
     * Detaches all animation event listeners that are currently bound to this component.
     */
    private clearAllListeners(): void {
      this.onComplete = undefined;
      this._onCompleteCallbacks = undefined;
      this._onSequenceCompleteCallbacks = undefined;
      if (this._animation !== undefined) {
        this._animation.clearAllListeners();
      }
    }

    /**
     * If secondary assets are ready, prepare swap to it.
     * @param message The message which triggered the load.
     */
    private onSecondaryAssetLoaded(message: IMessage): boolean {
      // The messages to still listen for for remaining asset loads.
      let remainingMessages: string[] = [];

      // Check the remaining assets for the best one loaded right now.
      for (
        let index = this._typedConfig.secondaryAssets.length - 1;
        index >= this._currentAssetIndex + 1;
        index--
      ) {
        const assetConfig: SpineSecondaryAssetConfig =
          this._typedConfig.secondaryAssets[index];

        // It's not loaded yet, save the messages we still need to listen for, then try the next.
        if (!AssetManager.isAssetLoaded(assetConfig.assetName)) {
          if (Utilities.existsAny(assetConfig.messages)) {
            remainingMessages.push(...assetConfig.messages);
          }

          continue;
        }

        // Only keep the highest index.
        if (index > this._availableLoadedAssetIndex) {
          this._availableLoadedAssetIndex = index;
          this._secondarySwapCountdown =
            assetConfig.additionalFramesBeforeSecondarySwap;
        }

        // Unsub from all messages for this tier.
        for (const loadMessage of assetConfig.messages) {
          if (!ArrayUtilities.contains(remainingMessages, loadMessage)) {
            this.unsubscribe(loadMessage);
          }
        }
      }

      return true;
    }

    /**
     * Handle application of a device-based override, usually due to orientation change.
     * @param deviceOverride The device override to be applied.
     */
    public handleDeviceOverride(deviceOverride: any): void {
      super.handleDeviceOverride(deviceOverride);
      if (!this._isLoaded) {
        return;
      }

      const config = this._config as SpineAnimationComponentConfig;

      // Reset transform to base before applying orientation overrides to avoid drift
      if (this._baseTransform) {
        if (this._baseTransform.position !== undefined) {
          this.transform.position.copyFrom(this._baseTransform.position);
        }
        if (this._baseTransform.scale !== undefined) {
          this.transform.scale.copyFrom(this._baseTransform.scale);
        }
        if (this._baseTransform.rotation !== undefined) {
          this.transform.rotation.copyFrom(this._baseTransform.rotation);
        }
      }

      // Choose override block deterministically based on device and orientation
      let overrideConfig: any = undefined;
      if (
        DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE &&
        config.deviceOverrides?.mobile
      ) {
        if (
          deviceOverride === Orientation.PORTRAIT &&
          config.deviceOverrides.mobile.portrait
        ) {
          overrideConfig = config.deviceOverrides.mobile.portrait;
        } else if (
          deviceOverride === Orientation.LANDSCAPE &&
          config.deviceOverrides.mobile.landscape
        ) {
          overrideConfig = config.deviceOverrides.mobile.landscape;
        }
      } else if (config.deviceOverrides?.desktop) {
        overrideConfig = config.deviceOverrides.desktop;
      }

      // Decide which asset to use for this orientation. When no override specifies an asset,
      // keep current asset so we don't revert to base and undo a secondary asset swap (e.g. on mobile).
      const targetAssetName =
        overrideConfig?.assetName ??
        this._assetName ??
        this._baseAssetName ??
        config.assetName;
      if (!targetAssetName || targetAssetName === this._assetName) {
        // No asset change needed, just apply skin/animation overrides
        const currentAnimationId = this._animationId ?? config.animationId;
        const currentLoop = this._loop;
        const overrideSkin = overrideConfig?.skin;
        if (overrideSkin !== undefined) {
          this._animation.skin = overrideSkin;
          this._skin = overrideSkin;
        }
        const overrideAnim = overrideConfig?.animationId ?? currentAnimationId;
        this._animation.setToSetupPose();
        if (this._autoPlay && overrideAnim) {
          this._animation.play(overrideAnim, currentLoop);
        }
        // Apply transform/visibility overrides via base behavior
        super.handleDeviceOverride(deviceOverride);
        return;
      }

      const newAsset = AssetManager.getAsset(targetAssetName);
      if (!newAsset) {
        return;
      }

      // Reload the animation with the new asset
      const currentAnimationId = this._animationId ?? config.animationId;
      const currentLoop = this._loop;
      const currentTimeScale = this._timeScale;
      const currentSkin = this._skin;
      // Reset secondary swap state so we don't carry over portrait swaps into landscape
      this._currentAssetIndex = -1;
      this._availableLoadedAssetIndex = -1;
      this._secondarySwapCountdown = -1;

      // Store reference to old animation before destroying
      const oldAnimation = this._animation;
      const oldDisplayObject = this._displayObject;

      // Destroy old animation (this will handle cleanup)
      if (oldAnimation) {
        // Remove from container if it exists
        if (this.gameObject && this.gameObject.container && oldDisplayObject) {
          try {
            // Try to get the child index - this will throw if not in container
            const childIndex =
              this.gameObject.container.getChildIndex(oldDisplayObject);
            if (childIndex >= 0) {
              this.gameObject.container.removeChild(oldDisplayObject);
            }
          } catch (e) {
            // Display object is not in container, that's fine - continue
          }
        }

        oldAnimation.destroy();
        this._animation = undefined;
        this._displayObject = undefined;
      }

      // Create new animation with selected asset
      this._assetName = targetAssetName;
      this._animation = RenderManager.createAdapterObject<ISpineAnimation>(
        AdapterObjectType.SPINE_ANIMATION,
        newAsset,
        currentAnimationId,
        currentLoop,
        currentTimeScale,
      );

      this.setDisplayObject(this._animation);

      // Apply config settings to new display object (similar to BaseComponent.load())
      if (this._displayObject) {
        const baseConfig = this._config as BaseComponentConfig;
        if (this._displayObject.name !== this.name) {
          this._displayObject.name = this.name;
        }
        if (Utilities.exists(baseConfig.alpha)) {
          this._displayObject.alpha = baseConfig.alpha;
        }
        if (Utilities.exists(baseConfig.isVisible)) {
          this._displayObject.isVisible = baseConfig.isVisible;
        }
      }

      // Add new display object to container (since component is already loaded)
      // Only add if _shouldAddDisplayComponent is true (check via gameObject existence and container)
      if (
        this.gameObject &&
        this.gameObject.container &&
        this._displayObject &&
        this._shouldAddDisplayComponent
      ) {
        try {
          // Check if it's already in the container
          const childIndex = this.gameObject.container.getChildIndex(
            this._displayObject,
          );
          // If we get here, it's already in the container, don't add again
        } catch (e) {
          // Not in container, so add it
          this.gameObject.container.addChild(this._displayObject);
        }
      }

      // Restore skin if it was set
      const overrideSkin = overrideConfig?.skin;
      if (overrideSkin !== undefined) {
        this._animation.skin = overrideSkin;
        this._skin = overrideSkin;
      } else if (currentSkin !== undefined) {
        this._animation.skin = currentSkin;
      }

      // Update secondary assets if provided; otherwise revert to base secondary assets
      if (overrideConfig?.secondaryAssets !== undefined) {
        this._typedConfig.secondaryAssets = this.cloneSecondaryAssetsFromJson(
          overrideConfig.secondaryAssets,
        );
      } else if (this._baseSecondaryAssets !== undefined) {
        this._typedConfig.secondaryAssets = this.cloneSecondaryAssets(
          this._baseSecondaryAssets,
        );
      }

      // Restart animation to ensure clean state after asset swap
      const overrideAnim = overrideConfig?.animationId ?? currentAnimationId;
      this._animation.setToSetupPose();
      if (this._autoPlay && overrideAnim) {
        this._animation.play(overrideAnim, currentLoop);
      }

      // Apply transform/visibility overrides via base behavior (after asset swap)
      super.handleDeviceOverride(deviceOverride);
    }

    /**
     * Resets the internal animation, clearing tracks and resetting joints.
     * If restoreAnimationAfterReset is set, plays the default animation (animationId) on track 0 after reset.
     * @param message The message which triggered the reset. Unused.
     */
    private onAnimationReset(message: IMessage): boolean {
      if (Utilities.exists(this._animation)) {
        this._animation.reset();
        if (
          this._typedConfig.restoreAnimationAfterReset &&
          Utilities.exists(this._typedConfig.animationId)
        ) {
          this._animation.play(this._typedConfig.animationId, this._loop, 0);
        }
        return true;
      }
      return false;
    }

    /**
     * Changes a spine animation's skin
     * @param message The message which triggered the skin change.
     */
    private onSkinChange(message: IMessage): boolean {
      if (Utilities.exists(this._skinChangeMessages)) {
        // Clone the skinChangeMessages dictionary, and replace complex strings,
        // which allows the parcel to specify the skinId
        const skinChangeMessages = ObjectUtilities.clone(
          this._skinChangeMessages,
        );
        ObjectUtilities.replaceComplexStrings(
          skinChangeMessages,
          message.parcel,
        );

        let skinId = skinChangeMessages[message.code];
        if (skinId !== undefined) {
          if (Array.isArray(skinId)) {
            this.skin = ArrayUtilities.getRandomElement(skinId);
          } else {
            this.skin = skinId;
          }
        }
        return true;
      }
      return false;
    }

    /**
     * Call all pending animation completion events.
     */
    private callPendingCompletions(): void {
      for (const index of this._tracksPendingCompletion) {
        const trackEntry: any = this._animation.getTrackEntryByIndex(index);
        if (!Utilities.exists(trackEntry)) {
          continue;
        }
        this.onComplete(trackEntry);
      }

      this._tracksPendingCompletion = [];
    }

    /**
     * Refreshes all animations on this animator using the definitions in the passed track entries.
     * @param trackEntries The track entries to define what animation states to refresh to.
     */
    private refreshAllAnimations(trackEntries: ITrackEntry[]): void {
      // Play the associated animations at the track time they left off at.
      for (const trackEntry of trackEntries) {
        // In this array, Spine keeps emptied entries as null.
        if (!Utilities.exists(trackEntry?.animation)) {
          continue;
        }

        // Play the animation defined on this track, with all saved params.
        this._animation.play(
          trackEntry.animation.name,
          trackEntry.loop,
          trackEntry.trackIndex,
          trackEntry.trackTime,
        );
      }
    }

    /**
     * Validates the component for any invalid configuration or naming usages
     * Needs to be done after the asset is loaded so it has access to the available animation names
     */
    private validateComponent(): void {
      assert(
        Utilities.exists(this._animation),
        `Performing validation on "${this.name}", and the animation has not been set.`,
      );

      for (const sequence of this._animationSequences) {
        // if the sequence does not have a name specified, skip it
        if (!Zen.Utilities.exists(sequence.name)) {
          continue;
        }

        // check that the sequence name does not match any animation names in the spine file
        assert(
          !this._animation.hasAnimation(sequence.name),
          `Sequence name "${sequence.name}" matches an animation name in "${this.name}" component`,
        );

        // check that the sequence name does not match any defined alias names
        assert(
          !ArrayUtilities.find(
            this._animationAliases,
            (alias) => alias.aliasName === sequence.name,
          ),
          `Sequence name "${sequence.name}" matches an animationAlias name in "${this.name}" component`,
        );
      }

      for (const alias of this._animationAliases) {
        // check that the alias name does not match any animation names in the spine file
        assert(
          !this._animation.hasAnimation(alias.aliasName),
          `Alias name "${alias.aliasName}" matches an animation name in "${this.name}" component`,
        );
      }
    }
  }
}
