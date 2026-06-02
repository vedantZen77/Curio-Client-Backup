/// <reference path="../const/messageConsts.ts" />
/// <reference path="../../interfaces/messaging/IMessageHandler.ts" />
/// <reference path="audioConfig.ts" />
/// <reference path="audioCategory.ts" />
/// <reference path="audioStore.ts" />
/// <reference path="audioSpriteInfo.ts" />
/// <reference path="audioClip.ts" />
/// <reference path="audioEnums.ts" />

module Zen {

    /**
     * Singleton which acts as a unified source for system-wide audio objects such as the context which all web audio
     * plays from as well as utility functions which help determine the capabilities of the system and what audio API
     * to use.
     * @preferred
     */
    export class AudioSystem {

        /**
         * Messages used by AudioSystem.
         */
        public static readonly MESSAGES = {
            AssetDecoded: "AudioSystem:AssetDecoded",
            AudioSystemReady: "AudioSystem:IsReady",
            CategoryMuteChange: "AudioSystem:CategoryMuteChange",
            GlobalPauseChange: "AudioSystem:GlobalPauseChange",
            MasterVolumeChange: "AudioSystem:MasterVolumeChange",
            ExecuteAction: "AudioSystem:ExecuteAction"
        };

        /**
         * Component name of the mast audio source on the master game object.
         */
        public static readonly MASTER_AUDIO_SOURCE_NAME: string = "masterAudioSource";

        private static readonly CONFIG_FILE_NAME: string = "audioConfig.json";
        private static readonly DEVICE_LOCK_CODE: string = "Client.DeviceLocked";
        private static readonly DEVICE_RESTORE_CODE: string = "Client.DeviceFocusRestored";
        private static _codecs: Dictionary<{

            /**
             * String array of codecs.
             */
            codecs: string[],

            /**
             * Optional string array of passable values that are mapped to the codec array.
             */
            passableValues?: string[]
        }>;

        private static _hasWebAudioSupport: boolean;
        private static _context: AudioContext;
        private static _config: AudioConfig;
        private static _subscriptionIDs: number[] = [];
        private static _preferredAudioCodec: string;
        private static _categories: Dictionary<AudioCategory> = {};
        private static _paused: boolean = false;
        private static _hasParsedConfig: boolean = false;
        private static _lastPauseTime: number = Date.now();
        private static _isAudioUnlocked: boolean = false;
        private static _isDeviceLocked: boolean = false;
        private static _lastUsedGrabBagClip: Dictionary<string> = {};
        private static _defaultAudioCategory: AudioCategory;
        private static _defaultClipVolume: number;

        // This handles the execute action messages.
        private static _manualActionHandler: AudioManualActionHandler;

        /**
         * Static singleton, so no constructor.
         */
        private constructor() { }

        /**
         * Getter for the audio context used by the system singleton. This should be used globally as the main audio context.
         * @returns The singleton's web audio context.
         */
        public static get context(): AudioContext {
            return AudioSystem._context;
        }

        /**
         * The list of configured audio categories.
         */
        public static get categories(): Dictionary<AudioCategory> {
            return AudioSystem._categories;
        }

        /**
         * Indicates whether the audio system is ready to start handling audio requests.
         */
        public static get isReady(): boolean {
            return AudioSystem._hasParsedConfig;
        }

        /**
         * Represents the preferred audio codec (i.e. file extension) based on the browser.
         * If there is no audio support, this will be undefined.
         * @returns The preferred audio codec, if any.
         */
        public static get preferredAudioCodec(): string {
            return AudioSystem._preferredAudioCodec;
        }

        /**
         * Represents whether or not audio is currently globally paused.
         * @returns True if audio is currently paused globally, false otherwise.
         */
        public static get isPaused(): boolean {
            return AudioSystem._paused;
        }

        /**
         * Returns the default audio category
         */
        public static get defaultCategory(): AudioCategory {
            return this._defaultAudioCategory;
        }

        /**
         * Returns the default clip volume
         */
        public static get defaultClipVolume(): number {
            return this._defaultClipVolume;
        }

        /**
         * Basic start up of the AudioSystem. Starts listening for the audio config to be loaded.
         */
        public static initialize(): void {

            if ( !AudioSystem.checkWebAudioSupport() ) {
                return;
            }

            AudioSystem._subscriptionIDs.push( MessagePublisher.subscribe( ServerMessage.SERVICE_READY, AudioSystem.onServiceReady ) );

            AudioSystem.registerFocusEvents();
            AudioStore.initialize();
            AudioSystem.generateCodecMap();

            // Setup event listeners to unlock audio on browsers that require direct user input to do so.
            AudioSystem.setupUnlockAudioListeners();

            // Determine the preferred audio extensions based on the browser type.
            AudioSystem._preferredAudioCodec = ".mp3";

            this._manualActionHandler = new AudioManualActionHandler();
        }

        /**
         * Returns whether a specific audio codec format (file extension) is supported.
         * @param extension The codec to check support for. This is just the file extension (e.g. "mp3").
         * @returns True if the requested codec is supported.
         */
        public static isCodecSupported( extension: string ): boolean {
            try {
                if ( !AudioSystem._codecs[extension] ) {
                    zenDiagnostics.warn( "AudioSystem::isCodecSupported() - Unknown sound codec " + extension );
                    return false;
                }

                // Construct the audio source which will be used for testing codecs as well as the list of codecs to test
                const audioTester = new Audio();

                // When testing a coded there are currently 3 possible answers for support: "probably", "maybe", and
                // "".This array contains which values will give a green light to play. In the general case, only
                // accept probably.Certain codecs will allow more lenient values to be passable.
                const passableValues: string[] = ["probably", ...AudioSystem._codecs[extension].passableValues];

                // Test each of the generated codec strings against our tester source. We'll return true as soon as any of them pass a canPlayType check.
                for ( const codec of AudioSystem._codecs[extension].codecs ) {
                    const testerReturn = audioTester.canPlayType( codec );

                    if ( passableValues.indexOf( testerReturn ) >= 0 ) {
                        return true;
                    }
                }
            } catch ( e ) {
                return false;
            }

            return false;
        }

        /**
         * Pauses audio globally.
         */
        public static pause(): void {
            if ( AudioSystem._paused ) {
                return;
            }

            AudioSystem._paused = true;
            AudioSystem._lastPauseTime = Date.now();
            if ( AudioSystem._hasParsedConfig ) {
                AudioSystem._context.suspend().catch( ( err ) => {
                    zenDiagnostics.warn( "Audio context suspend promise failed!" );
                } );
                Message.postPriority( AudioSystem.MESSAGES.GlobalPauseChange, { paused: true } );
            }
        }

        /**
         * Unpause audio globally.
         */
        public static resume(): void {
            if ( !AudioSystem._paused ) {
                return;
            }

            AudioSystem._paused = false;
            if ( AudioSystem._hasParsedConfig ) {
                AudioSystem.forceContextResume( true );
                const timePassed = ( Date.now() - AudioSystem._lastPauseTime ) / 1000;
                Message.postPriority( AudioSystem.MESSAGES.GlobalPauseChange, { paused: false, timePassed } );
            }
        }

        /**
         * Listens for when the casino service is ready.
         * This is necesssary because local storage settings were being initialized and used before the
         * service's local storage manager was being properly initialized.
         * @param message The incoming message send by the messaging system.
         * @returns True if the message was handled by the audio system, false otherwise.
         */
        public static onServiceReady( message: IMessage ): boolean {
            if ( AssetManager.isAssetLoaded( AudioSystem.CONFIG_FILE_NAME ) ) {
                AudioSystem.onAssetLoaded( undefined );
            } else {
                AudioSystem._subscriptionIDs.push( MessagePublisher.subscribe(
                    AssetManager.Messages.AssetLoaded + ":" + AudioSystem.CONFIG_FILE_NAME, AudioSystem.onAssetLoaded ) );
            }
            return true;
        }

        /**
         * Listens for asset loading messages to receive the audio config.
         * @param message The incoming message send by the messaging system.
         * @returns True if the message was handled by the audio system, false otherwise.
         */
        public static onAssetLoaded( message: IMessage ): boolean {
            const originalAssetData = AssetManager.getAssetData( AudioSystem.CONFIG_FILE_NAME );
            if ( originalAssetData !== undefined ) {
                // Now that the system has the regular asset data it is safe to begin setup.
                // Check to see if there is a debug config available for swap in, then parse the appropriate configuration.
                const assetData = AudioSystem.getDebugAudioConfig() || originalAssetData;
                AudioSystem.parseConfigFile( assetData );
            }
            return true;
        }

        /**
         * Gets an audio action by its unique name as defined in the audio config.
         * @param actionName The audio action to retrieve by name.
         * @returns The audio action object for the action with the specified name.
         */
        public static getAction( actionName: string ): AudioAction {
            if ( AudioSystem._config === undefined ) {
                zenDiagnostics.warn( "AudioSystem::getAction() - getAction called before audio config was loaded." );
                return undefined;
            }

            return AudioSystem._config.actions[actionName];
        }

        /**
         * Gets an audio clip by its unique name as defined in the audio config.
         * @param clipName The audio clip to retrieve by name.
         * @returns The clip object for the clip with the specified name.
         */
        public static getClip( clipName: string ): AudioClip {
            // Since the config is where sprites are defined we need to bail if it's not yet loaded.
            if ( AudioSystem._config === undefined ) {
                zenDiagnostics.warn( "AudioSystem::getClip() - getClip called before audio config was loaded." );
                return undefined;
            }

            // Iterate over the clips in each parsed audio sprite to find the one with the matching name.
            // We return with whatever the first match is.
            for ( const spriteName in AudioSystem._config.spriteMap ) {
                if ( AudioSystem._config.spriteMap.hasOwnProperty( spriteName ) === false ) {
                    continue;
                }
                const sprite = AudioSystem._config.spriteMap[spriteName];
                for ( const spriteClip in sprite.clips ) {
                    if ( spriteClip === clipName ) {
                        return sprite.clips[spriteClip];
                    }
                }
            }

            return undefined;
        }

        /**
         * Given a clip name, finds the sprite it's a part of and then gets the raw asset the sprite is assigned to. NO FILE EXTENSIONS.
         * @param clipName The name of the clip to get the containing asset for.
         * @param getNameOnly Optional. If true, then just the asset name will be returned instead of the asset data itself.
         * @returns The raw audio buffer representing the asset that the specified clip is a part of, or the asset's name.
         */
        public static getAssetByClip( clipName: string, getNameOnly: boolean = false ): AudioBufferType | string {
            for ( const spriteName in AudioSystem._config.spriteMap ) {
                if ( AudioSystem._config.spriteMap.hasOwnProperty( spriteName ) === false ) {
                    continue;
                }
                const sprite = AudioSystem._config.spriteMap[spriteName];
                if ( sprite.clips[clipName] !== undefined ) {
                    if ( getNameOnly ) {
                        return sprite.source;
                    } else {
                        return AudioStore.instance.getAsset( sprite.source );
                    }
                }
            }

            return undefined;
        }

        /**
         * Given the source file name, gets the raw asset data for that file if it's loaded. NO FILE EXTENSIONS.
         * @param sourceName The name of the file whose asset data should be retrieved.
         * @returns The raw asset stored under the given source name.
         */
        public static getAssetBySource( sourceName: string ): AudioBufferType {
            return AudioStore.instance.getAsset( sourceName );
        }

        /**
         * Returns a boolean representing if the audio asset tied to the specified clip has been registered in the internal store.
         * @param clipName The clip whose containing asset's load state should be retrieved.
         * @returns True if the asset has loaded and is in the internal store.
         */
        public static isAssetLoaded( clipName: string ): boolean {
            return ( AudioSystem.getAssetByClip( clipName ) !== undefined );
        }

        /**
         * Determines whether the provided action is ready to be played, meaning its clip or all clips in its grab bag (if it has one)
         * all have their source file loaded.
         * @param action The action (or the name of an action) whose load status should be validated.
         * @returns True if the required assets for this action are validated.
         */
        public static isActionReadyToPlay( action: string | AudioAction ): boolean {
            const checkedAction: AudioAction = typeof action === "string" ? AudioSystem.getAction( action ) : action;

            // If the action has a grab bag, fail if ANY clips in the grab bag aren't loaded as any of them could be selected randomly.
            if ( checkedAction.grabBag !== undefined ) {
                const grabBags = AudioSystem._config.grabBags[checkedAction.grabBag];
                if ( !Utilities.exists( grabBags ) ) {
                    throw new Error( `No audio grab bag found with name "${checkedAction.grabBag}"` );
                }
                for ( const grabBagClip of grabBags ) {
                    if ( !AudioSystem.isAssetLoaded( grabBagClip ) ) {
                        return false;
                    }
                }

                // Otherwise, only fail if its specifically configured clip isn't loaded.
            } else if ( checkedAction.clip !== undefined && !AudioSystem.isAssetLoaded( checkedAction.clip ) ) {
                return false;
            }

            // If we got to this point, everything required for this action to execute is loaded.
            return true;
        }

        /**
         * Returns a random clip from the grab bag with the given name.
         * @param grabBagName The name of the grab bag to get a random clip from.
         * @returns The audio clip object whose name was randomly grabbed from the specified bag.
         */
        public static getRandomFromGrabBag( grabBagName: string ): string {
            const potentialClips = AudioSystem._config.grabBags[grabBagName];
            if ( potentialClips !== undefined ) {

                // Get a random clip from the list.
                let randomIndex = Math.floor( Math.random() * potentialClips.length );
                let chosenClipName = potentialClips[randomIndex];

                // If the random clip is the last one used from this bag (and there's more than one in the bag), repeat until we choose a NEW one.
                if ( potentialClips.length > 1 && chosenClipName === AudioSystem._lastUsedGrabBagClip[grabBagName] ) {
                    while ( chosenClipName === AudioSystem._lastUsedGrabBagClip[grabBagName] ) {
                        randomIndex = Math.floor( Math.random() * potentialClips.length );
                        chosenClipName = potentialClips[randomIndex];
                    }
                }

                AudioSystem._lastUsedGrabBagClip[grabBagName] = chosenClipName;
                return chosenClipName;
            } else {
                return undefined;
            }
        }

        /**
         * Returns the list of clips in the given grab bag.
         * @param grabBagName The name of the grab bag to get the clips for.
         * @returns The array of audio clip names contained within the specified grab bag, or undefined if the grab bag name is invalid.
         */
        public static getGrabBagClips( grabBagName: string ): string[] {
            return AudioSystem._config.grabBags[grabBagName];
        }

        /**
         * Returns an instance of the type of audio that is meant to be used based on the audio environment (i.e. if web audio is available and allowed).
         * @param maxConcurrentSounds The maximum number of sounds the new adapter should be able to play at once.
         * @returns The new audio adapter.
         */
        public static getAdapterInstance( maxConcurrentSounds: number ): IAudioAdapter {
            return new Wubius.WubiusWebAudioAdapter( maxConcurrentSounds );
        }

        /**
         * Attempts to check and store the browser's web audio API support status, then creates a web audio context if the API is supported.
         */
        public static checkWebAudioSupport(): boolean {

            // Skip this if we've already run it.
            if ( Utilities.exists( AudioSystem._hasWebAudioSupport ) ) {
                return AudioSystem._hasWebAudioSupport;
            }

            try {
                // Attempt to find and instantiate the web audio context class based on the browser.
                const ctxClass = ( window as any ).webkitAudioContext || ( window as any ).mozAudioContext ||
                    ( window as any ).oAudioContext || ( window as any ).msAudioContext || AudioContext;
                let ctx = new ctxClass();

                // If it was instantiated correctly, we can store it as our context then clean up.
                if ( ctx !== undefined ) {
                    AudioSystem._context = ctx;
                    AudioSystem._hasWebAudioSupport = true;
                } else {
                    AudioSystem._hasWebAudioSupport = false;
                    return false;
                }

                return true;
            } catch ( e ) {
                AudioSystem._hasWebAudioSupport = false;
                return false;
            }
        }

        private static getDebugAudioConfig(): any {
            const isDebug: boolean = Zen.DataManager.getValue( Zen.Data.Diagnostics.IS_ZEN_DEBUG );
            if ( isDebug !== true ) {
                return undefined;
            }

            try {
                let xhr = new XMLHttpRequest();
                xhr.open( "GET", Zen.AssetManager.getAssetPath( "config/" + AudioSystem.CONFIG_FILE_NAME ), false );
                xhr.send();

                if ( xhr.status === 200 ) {
                    // sync requests will not allow for the response type to be changed before requesting.
                    // this forces parsing the responseText.
                    return JSON.parse( xhr.responseText );
                }
                return undefined;
            } catch {
                zenDiagnostics.warn( "Unable to retrieve debug audio configuration due to error." );
                return undefined;
            }
        }

        private static forceContextResume( justChangedState: boolean = false ) {
            if ( AudioSystem._context ) {
                AudioSystem._context.resume();

                let newState: string = AudioSystem._context.state;
                if ( ( newState !== "running" && newState !== undefined ) || justChangedState ) {
                    TimerManager.startUniqueTimer( "AudioSystem_forceContextResume", 0.25, AudioSystem.forceContextResume );
                }
            }
        }

        /**
         * Runs through the audio config JSON object and generates an AudioConfig object based on its properties.
         * The created audio config is stored locally as a private variable, not returned.
         * @param rawJSONConfig The audio config file as a JSON object.
         */
        private static parseConfigFile( rawData: any ): void {

            // Keep track of the registered clips for validating actions and grab bags.
            const registeredClips: Dictionary<string> = {};

            // Grab the raw data from the asset and then grab the easy, top level fields.
            const masterVolume = rawData.masterVolume;
            assert( Utilities.exists( masterVolume ), `"masterVolume" not configured.` );
            this._defaultClipVolume = rawData.defaultClipVolume;
            assert( Utilities.exists( this._defaultClipVolume ), `"defaultClipVolume" not configured.` );
            AudioSystem._categories = rawData.categories;

            // Instantiate the more complicated objects that we'll parse out.
            const spriteMap: Dictionary<AudioSpriteInfo> = {};
            const actions: Dictionary<AudioAction> = {};
            const grabBags: Dictionary<string[]> = rawData.grabBags;

            // Load the audio categories.
            let globalCategory: AudioCategory;
            let foundDefaultCategory: boolean;
            for ( const categoryName in rawData.categories ) {
                if ( rawData.categories.hasOwnProperty( categoryName ) === false ) {
                    continue;
                }
                const categoryData = rawData.categories[categoryName];
                const category = new AudioCategory(
                    categoryName,
                    categoryData.dataKey,
                    ArrayUtilities.wrapAsArray( categoryData.enabledMessages ),
                    ArrayUtilities.wrapAsArray( categoryData.disabledMessages ),
                    categoryData.isGlobal,
                    categoryData.isDefault
                );
                AudioSystem.categories[category.name] = category;
                if ( category.isDefault ) {
                    if ( foundDefaultCategory ) {
                        throw new AudioConfigError( "Multiple default audio categories found!", category );
                    }
                    foundDefaultCategory = true;
                    this._defaultAudioCategory = category;
                }

                // Enforce that only one category is configured as a global category.
                if ( category.isGlobal ) {
                    if ( globalCategory !== undefined ) {
                        throw new AudioConfigError( `Audio category '${category.name}' was set as a global category but ` +
                            `category '${globalCategory}' was already set as one. Only one global category is allowed.` );
                    } else {
                        globalCategory = category;
                    }
                }
            }

            if ( !this._defaultAudioCategory ) {
                this._defaultAudioCategory = globalCategory;
            }

            // Sprites are stored as objects, keyed by sprite name, with clip sub-objects, keyed by clip name.
            // So on the first level we need iterate over the sprite name keys within the sprite info object.
            for ( const spriteName in rawData.spriteInfo ) {
                if ( rawData.spriteInfo.hasOwnProperty( spriteName ) === false ) {
                    continue;
                }

                // We'll grab the sprite object and create our new sprite with the name being the current key.
                const spriteData = rawData.spriteInfo[spriteName];
                const audioSprite = new AudioSpriteInfo( spriteName, spriteData.source, {} );

                // Then, we iterate over all of the clip name keys and create a clip matching the object properties.
                for ( const clipName in spriteData.clips ) {
                    if ( spriteData.clips.hasOwnProperty( clipName ) ) {

                        // Give an error if a clip with this name is already registered.
                        if ( registeredClips.hasOwnProperty( clipName ) ) {
                            throw new AudioConfigError( `Clip ${clipName} is defined in both sprite '${registeredClips[clipName]}' and ` +
                                `in sprite '${spriteName}'. Clip names must be unique.` );
                        } else {
                            registeredClips[clipName] = spriteName;
                        }

                        const clipData = spriteData.clips[clipName];
                        const clip = new AudioClip( clipName, clipData.start, clipData.duration );
                        audioSprite.clips[clipName] = clip;

                        // Register default clip actions
                        for ( const defaultActionTypeString of Object.keys( DefaultClipActionType ) ) {
                            const defaultAction: AudioAction = this.createDefaultActionForClip( clip, DefaultClipActionType[defaultActionTypeString] );
                            actions[defaultAction.name] = defaultAction;
                        }
                    }
                }

                spriteMap[spriteName] = audioSprite;
            }

            // Similar thing with the audio actions. Each action is keyed by a name which maps to an object with all of the action data.
            for ( const actionName in rawData.actions ) {
                if ( rawData.actions.hasOwnProperty( actionName ) ) {
                    const actionClip = rawData.actions[actionName].clip;
                    if ( Utilities.exists( actionClip ) && registeredClips[actionClip] === undefined ) {
                        throw new AudioConfigError( `Action '${actionName}' configured with non-existent clip '${actionClip}'. Ensure ` +
                            `the clip is registered within a 'clips' object in a sprite. Clip names are case-sensitive.` );
                    }
                    actions[actionName] = new AudioAction( actionName, rawData.actions[actionName] );
                }
            }

            // Finally create the actual config and master volume objects from all of the parsed out data.
            AudioSystem._config = new AudioConfig( actions, spriteMap, grabBags );
            MasterVolume.initialize( masterVolume );
            // // Force global mute on startup
            // MasterVolume.setMute( true );

            // We can unsubscribe now that the config has been loaded.
            if ( AudioSystem._subscriptionIDs !== undefined ) {
                for ( let id of AudioSystem._subscriptionIDs ) {
                    MessagePublisher.unsubscribe( id );
                }
                AudioSystem._subscriptionIDs = undefined;
            }

            AudioSystem._hasParsedConfig = true;
            Message.postPriority( AudioSystem.MESSAGES.AudioSystemReady );

            // Now that the config has been parsed, set the pause state if we were paused before the config parsed
            if ( AudioSystem.isPaused ) {
                AudioSystem.pause();
            }
        }

        private static createDefaultActionForClip( clip: AudioClip, actionType: DefaultClipActionType ): AudioAction {
            const actionParams: any = {
                volume: this._defaultClipVolume,
                clip: clip.name,
                category: this._defaultAudioCategory.name,
                action: actionType
            };

            if ( actionType === DefaultClipActionType.PLAY_LOOP ) {
                actionParams.loop = true;
                actionParams.action = AudioActionType.PLAY;
            }

            const returnAction = new AudioAction( clip.name + ":" + actionType, actionParams );
            return returnAction;
        }

        /**
         * Sets up the codec map which determines the codec strings and passable values for each audio codec by file extension.
         */
        private static generateCodecMap(): void {
            AudioSystem._codecs = {};
            AudioSystem._codecs.mp3 = { codecs: ["audio/mp3;"], passableValues: ["maybe"] };
            AudioSystem._codecs.mpeg = { codecs: ["audio/mpeg;"], passableValues: [] };
            AudioSystem._codecs.aac = { codecs: ["audio/aac;"], passableValues: [] };
            AudioSystem._codecs.caf = { codecs: ["audio/x-caf;"], passableValues: [] };
            AudioSystem._codecs.weba = { codecs: ["audio/webm; codecs=\"vorbis\""], passableValues: [] };
            AudioSystem._codecs.webm = { codecs: ["audio/webm; codecs=\"vorbis\""], passableValues: [] };
            AudioSystem._codecs.dolby = { codecs: ["audio/mp4; codecs=\"ec-3\""], passableValues: [] };
            AudioSystem._codecs.flac = { codecs: ["audio/x-flac;", "audio/flac;"], passableValues: [] };
            AudioSystem._codecs.m4a = { codecs: ["audio/x-m4a;", "audio/m4a;", "audio/aac;"], passableValues: ["maybe"] };
            AudioSystem._codecs.ogg = { codecs: ["audio/ogg; codecs=\"vorbis\""], passableValues: [] };
            AudioSystem._codecs.opus = { codecs: ["audio/ogg; codecs=\"opus\""], passableValues: [] };
            AudioSystem._codecs.oga = { codecs: ["audio/ogg; codecs=\"vorbis\""], passableValues: [] };
            AudioSystem._codecs.wav = { codecs: ["audio/wav; codecs=\"1\""], passableValues: [] };
            AudioSystem._codecs.mp4 = { codecs: ["audio/x-mp4;", "audio/mp4;", "audio/aac;"], passableValues: [] };
        }

        /**
         * Sets up listeners for automatically pausing and resuming auto based on document visibility.
         */
        private static registerFocusEvents(): void {

            // We always want to listen to the global device lock code to handle focus changes.
            MessagePublisher.subscribe( AudioSystem.DEVICE_LOCK_CODE, AudioSystem.onDeviceLockChange );
            MessagePublisher.subscribe( AudioSystem.DEVICE_RESTORE_CODE, AudioSystem.onDeviceLockChange );

            // Try to find the name of the visibility change event if the browser supports it.
            // This has been supported for a while but some stuff (e.g. IE <10) doesn't support it at all.
            let hideEventName;
            let hiddenFieldName;
            if ( "hidden" in document ) {
                hideEventName = "visibilitychange";
                hiddenFieldName = "hidden";
            } else {
                const vendorPrefixes = ["webkit", "moz", "ms", "o"];
                for ( const prefix of vendorPrefixes ) {
                    if ( ( prefix + "visibilitychange" ) in document ) {
                        hideEventName = prefix + "visibilitychange";
                        hiddenFieldName = prefix + "Hidden";
                    }
                }
            }

            // If we found a valid visibilitychange event, use it to toggle pause.
            if ( hideEventName !== undefined ) {
                document.addEventListener( hideEventName, () => {
                    if ( document[hiddenFieldName] ) {
                        AudioSystem.pause();
                    } else {
                        AudioSystem.resume();
                    }
                }, false );

                // If the visibility API isn't supported, fall back to blur/focus.
            } else {
                window.addEventListener( "blur", AudioSystem.pause );
                window.addEventListener( "focus", AudioSystem.resume );
            }
        }

        /**
         * Triggered when the device is locked or unlocked as determined by a received message indicating that the log toggle has occurred.
         */
        private static onDeviceLockChange( message: IMessage ): boolean {
            if ( AudioSystem._isAudioUnlocked ) {
                AudioSystem._isDeviceLocked = !AudioSystem._isDeviceLocked;

                if ( AudioSystem._isDeviceLocked ) {
                    AudioSystem.pause();
                    return true;
                } else {
                    AudioSystem.resume();
                    return true;
                }
            }

            return false;
        }

        /**
         * Sets up listeners for automatically resuming the audio context when using the web audio API.
         */
        private static setupUnlockAudioListeners(): void {

            // If web audio, prepare the unlock on user touch support to enable audio in browser.
            if ( AudioSystem._hasWebAudioSupport ) {
                window.addEventListener( "touchstart", AudioSystem.unlockAudio, false );
                window.addEventListener( "touchend", AudioSystem.unlockAudio, false );
                window.addEventListener( "click", AudioSystem.unlockAudio, false );
            }
        }

        /*
         * Unlocks a suspended web audio context. NOTE: this supports web audio only right now.
         * IE is the only known fallback adapter browser and it does not have the need to click/tap to unlock audio.
         */
        private static unlockAudio( evt: Event ): void {
            if ( AudioSystem._isAudioUnlocked || !AudioSystem._hasWebAudioSupport ) {
                return;
            }

            try {

                // Create blank buffer and play it
                let ctx = AudioSystem._context;
                if ( ctx && ctx.state ) {
                    if ( ctx.state.toLowerCase() !== "running" ) {
                        ctx.resume();
                    }

                    if ( ctx.state.toLowerCase() === "running" ) {
                        let buffer = ctx.createBuffer( 1, 1, 22050 );
                        let source = ctx.createBufferSource();
                        source.buffer = buffer;
                        source.connect( ctx.destination );

                        // Play the empty buffer, very old versions of the web audio api use noteOn versus start
                        if ( typeof source.start === "undefined" ) {
                            ( source as any ).noteOn( 0 );
                        } else {
                            source.start( 0 );
                        }

                        source.onended = (): void => {
                            AudioSystem._isAudioUnlocked = true;
                        };

                        window.removeEventListener( "touchstart", AudioSystem.unlockAudio );
                        window.removeEventListener( "touchend", AudioSystem.unlockAudio );
                        window.removeEventListener( "click", AudioSystem.unlockAudio );

                        let self = this;
                    }
                } else {

                    // If the state variable doesn't exist we are in an extremely old implementation of the sound API. Most likely we are in Viper.
                    // Just set the audio to unlocked.
                    AudioSystem._isAudioUnlocked = true;
                    window.removeEventListener( "touchstart", AudioSystem.unlockAudio );
                    window.removeEventListener( "touchend", AudioSystem.unlockAudio );
                    window.removeEventListener( "click", AudioSystem.unlockAudio );
                }
            } catch ( e ) {
                zenDiagnostics.error( "AudioSystem - unlockAudio failure - " + e );
            }
        }
    }
}