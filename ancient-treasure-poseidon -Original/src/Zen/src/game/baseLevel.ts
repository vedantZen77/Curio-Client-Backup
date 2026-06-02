/// <reference path="../../interfaces/game/ILevel.ts" />
/// <reference path="../../interfaces/game/IGame.ts" />

module Zen {

    /**
     * Interface for pending object info, to be used when an object is pending load.
     */
    export interface IPendingObjectInfo {

        /**
         * The name of the object.
         */
        name: string;

        /**
         * The object instance.
         */
        objectInstance: IGameObject;
    }

    /**
     * Zen game level class. A level holds game objects.
     */
    export class BaseLevel extends BaseNameable implements ILevel, IMessageHandler {

        private _index: number;
        private _description: string = "";
        private _root: IGameObject;
        private _isPaused: boolean;
        private _isDestroyed: boolean;
        private _isActivated: boolean;
        private _isVisible: boolean;
        private _isLoaded: boolean;
        private _preloadChecks: number = 0;

        private _assetsLoaded: boolean = false;
        private _timeAccumulated: number;
        private _messageList: string[] = [];
        private _pendingObjects: IPendingObjectInfo[] = [];

        private _objectPools: Dictionary<GameObjectPool> = {};

        /**
         * The configuration for this level.
         */
        protected _levelConfiguration: any;

        /**
         * Creates and returns a new Zen level.
         * @param configuration The level configuration used during initialization.
         * @param index The index to be used for determining level layer ordering for this level.
         */
        public constructor( configuration: any, index: number ) {
            super( String( configuration.name ) );
            if ( !configuration.name ) {
                throw new Error( "BaseLevel:: ctor() - Level requires name to be present in it's configuration." );
            }

            this._isDestroyed = false;
            this._isActivated = true;
            this._index = index;

            this._levelConfiguration = configuration;
            if ( this._levelConfiguration === undefined || this._levelConfiguration === null ) {
                zenDiagnostics.error( "BaseLevel::ctor() - Undefined or null configuration passed." );
            }

            if ( this._levelConfiguration.name === undefined ) {
                throw new Error( "Level configuration must contain a name property!" );
            }

            if ( this._levelConfiguration.description === undefined ) {
                this._description = this.name;
            } else {
                this._description = this._levelConfiguration.description as string;
            }

            // The root should be created here so it is immediately accessible.
            const rootConfig = new GameObjectConfig();
            rootConfig.name = this.name + "_root";
            this._root = new GameObject( rootConfig );
            this._root.level = this;

            const messages: string[] = [
                SystemMessage.CANVAS_REPOSITION,
                SystemMessage.CANVAS_REPOSITION_UI,
            ];
            this.registerSubscriptions( messages, this );

            // Set up stuff for the preload since they're required for further loading of the level.
            // Only need to do checks if there are preload requirements in the first place.
            this.checkPreloaderRequirements();
            if ( !this._assetsLoaded ) {
                this.subscribe( AssetManager.Messages.AssetSetLoaded, this.onMessage.bind( this ) );
            }

            // Subscribe to the global orientation change message.
            this.subscribe( Zen.BrowserManager.MESSAGE_ORIENTATION_CHANGED, this.onOrientationChanged.bind( this ) );

            this._timeAccumulated = 0;
        }

        /**
         * Perform cleanup on this level and its objects.
         */
        public destroy(): void {
            if ( this._isDestroyed ) {
                return;
            }

            // The root is made in the constructor
            this._root.level = undefined;
            this._root.destroy();
            this._root = undefined;

            this.unsubscribe( Zen.BrowserManager.MESSAGE_ORIENTATION_CHANGED );
            this.unsubscribe( AssetManager.Messages.AssetSetLoaded );

            this._objectPools = undefined;

            this._isDestroyed = true;
            super.destroy();
        }

        /**
         * Returns the index for this level.
         */
        public get index(): number {
            return this._index;
        }

        /**
         * Sets the index for this level.
         */
        public set index( value: number ) {
            this._index = value;
        }

        /**
         * Gets the description of this level.
         */
        public get description(): string {
            return this._description;
        }

        /**
         * Gets the root game object for this level.
         */
        public get root(): IGameObject {
            return this._root;
        }

        /**
         * Gets the configuration of this level.
         */
        public get configuration(): any {
            return this._levelConfiguration;
        }

        /**
         * Indicates if a level is currently paused, not getting updates.
         */
        public get isPaused(): boolean {
            return this._isPaused;
        }

        /**
         * Indicates if the level is currently flagged as being destroyed.
         */
        public get isDestroyed(): boolean {
            return this._isDestroyed;
        }

        /**
         * Gets the current active state
         */
        public get isActivated(): boolean {
            if ( this.root !== undefined ) {
                return this._isActivated;
            } else {
                return this._isActivated;
            }
        }

        /**
         * Gets flag value indicating if the scene is currently visible or not.
         */
        public get isVisible(): boolean {
            if ( this.root !== undefined ) {
                return this.root.isVisible;
            } else {
                return false;
            }
        }

        /**
         * Gets flag value indicating if the level is loaded or not.
         */
        public get isLoaded(): boolean {
            return this._isLoaded;
        }

        /**
         * Returns the dictionary of object pools for this level.
         */
        public get gameObjectPools(): Dictionary<GameObjectPool> {
            return this._objectPools;
        }

        /**
         * Performs initialization routines on this level.
         */
        public initialize(): void {

            zenDiagnostics.log( "BaseLevel::initialize(" + this.name + ")" );
            this._timeAccumulated = 0;

            if ( this._messageList === undefined ) {
                this._messageList = [];
            }

            if ( this._messageList.length > 0 ) {
                for ( let message of this._messageList ) {
                    this.subscribe( message, this.onMessage.bind( this ) );
                }
            } else {
                this._messageList = undefined;
            }

            this.processConfiguration();
            this._root.initialize( Zen.Engine.components, Zen.Engine.behaviors );
        }

        /**
         * Indicates whether this level is in the asset preloading stage.
         * @param dt The delta time in milliseconds since the last update.
         * @returns True if at least one object in this level is still loading (i.e. Assets are still preloading); otherwise false.
         */
        public preLoading( dt: number ): boolean {

            // Timing for sending out preload update logs.
            let firstTime: boolean = ( this._timeAccumulated === 0 );
            this._timeAccumulated += dt;
            this._preloadChecks++;

            // Send out a message when the level finishes preloading or once per second while it waits.
            if ( this._assetsLoaded ) {
                zenDiagnostics.log( "%cBaseLevel(" + this.name + ")::preLoading(DONE)", "color:#00ff00" );
            } else if ( firstTime || this._timeAccumulated > 1.0 ) {
                this._timeAccumulated -= 1.0;
                if ( this._preloadChecks > 50 ) {
                    let setNames = this._levelConfiguration.assetSets as string[];
                    let setStr = "";
                    for ( let assetSetName of setNames ) {
                        let assetSet = AssetManager.getAssetSet( assetSetName );
                        if ( assetSet !== undefined ) {
                            for ( let assetName of assetSet.assetList ) {
                                setStr += `\t[${assetSet.setId}]:` + assetName + "\n";
                            }
                        } else {
                            setStr += `%cAsset Set does not exist: '${assetSetName}'`;
                        }
                    }
                    zenDiagnostics.log( `%cLevel '${this.name}' is STILL preLoading - What's going on here?\nAsset sets still not loaded:` + setStr,
                        "color:#ff6600", "color:#0000ff" );
                } else {
                    zenDiagnostics.log( "%cBaseLevel(" + this.name + ")::preLoading(IN PROGRESS...)", "color:#ffff00" );
                }
            }

            return !this._assetsLoaded;
        }

        /**
         * Engine callback - loads a level's scene.  Override and create your level scene here.
         */
        public load(): void {
            this._root.load();
            if ( DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE ) {
                this._root.handleDeviceOverride( DeviceCapabilities.getDeviceInformation().orientation );
            }
            this._isLoaded = true;
        }

        /**
         * Engine callback - unloads a level's scene.  Optinaly override to destroy resources.
         */
        public unload(): void {
            if ( this._isLoaded ) {
                this._root.unload();
                this._isLoaded = false;
            }
        }

        /**
         * Engine callback - called one frame before the update cycle begins.
         */
        public preupdate(): void {

            // Check if there are any pending objects that need to be added first.
            if ( this._pendingObjects.length > 0 ) {
                for ( let o of this._pendingObjects ) {
                    this.addObjectToParentObject( o.objectInstance, o.name );
                    o.objectInstance.initialize( Zen.Engine.components, Zen.Engine.behaviors );
                    o.objectInstance.load();
                }
                this._pendingObjects.length = 0;
            }

            this._root.preupdate();
            zenDiagnostics.log( "BaseLevel '" + this.name + "' preupdate." );
            if ( this._isActivated ) {
                this.onLevelActivated();
            }
        }

        /**
         * Called every frame, updating this game object and all its components. Recursively updates
         * child objects as well.
         * @param dt The delta time since the last frame in milliseconds.
         */
        public update( dt: number ): void {
            if ( this._root.isActive !== this._isActivated ) {
                this._root.isVisible = this._isActivated;
                this._root.isActive = this._isActivated;
                if ( this._isActivated ) {
                    this.onLevelActivated();
                } else {
                    this.onLevelDeactivated();
                }
            }

            // Check if there are any pending objects that need to be added first.
            if ( this._pendingObjects.length > 0 ) {
                for ( let o of this._pendingObjects ) {
                    this.addObjectToParentObject( o.objectInstance, o.name );
                    o.objectInstance.initialize( Zen.Engine.components, Zen.Engine.behaviors );
                    o.objectInstance.load();
                }
                this._pendingObjects.length = 0;
            }

            this.root.update( dt );
        }

        /**
         * Sets the level to the paused state. In the paused state, a level does not get updates.
         */
        public pause(): void {
            this._isPaused = true;
        }

        /**
         * Sets the level to the resumed state, after being paused.
         */
        public resume(): void {
            this._isPaused = false;
        }

        /**
         * Makes this level active. An active level is visible and getting updates.
         */
        public activate(): void {
            this._isActivated = true;
            Message.postPriority( LevelMessage.ACTIVATE, this );
        }

        /**
         * Deactivates this level. A deactivated level:
         * a) is invisible.
         * b) internal game objects and components are NOT getting updates.
         * c) the level class instance and views ARE getting updates, in case you need to check game state.
         */
        public deactivate(): void {
            this._isActivated = false;
            Message.postPriority( LevelMessage.DEACTIVATE, this );
        }

        /**
         * Adds the given child to this level's root object. Immediately added if the level has not yet loaded; otherwise added on the next update pass.
         * @param object The object to be added.
         * @param parentObjectName The object whose name to add the new object to. Optional. Default: undefined, adds to root unless defined.
         */
        public addChild( object: IGameObject, parentObjectName?: string ): void {
            if ( this._isLoaded ) {
                this.addObjectToParentObject( object, parentObjectName );
            } else {

                // Queue the object to be added.
                let info: IPendingObjectInfo = {
                    name: parentObjectName,
                    objectInstance: object,
                };
                this._pendingObjects.push( info );
            }
        }

        /**
         * Removes the given child from this level's root object.
         * @param object The object to be removed.
         * @param unload Unloads the object upon removal.
         */
        public removeChild( object: IGameObject, unload: boolean = false ): void {
            this._root.removeChild( object, unload );
            object.setParent( undefined );
        }

        /**
         * Gets a game object with the given name from this level.
         * @param objectName The name of the object to search for.
         * @returns The found game object if it exists; otherwise, undefined.
         */
        public getObject( objectName: string ): IGameObject {
            return this._root.getObject( objectName );
        }

        /**
         * Gets a reference to the given game component, by name, if it exists in the level. First match is returned.
         * @param componentName The name of game component you want to retrieve.
         * @returns The found component if it exists; otherwise, undefined.
         */
        public getComponentByName<T extends IComponent>( componentName: string ): T {
            return this._root.getComponentByName<T>( componentName );
        }

        /**
         * Gets a behavior with the given name from this level.
         * @param behaviorName The name of the behavior to search for.
         * @returns The found behavior if it exists; otherwise, undefined.
         */
        public getBehaviorByName( behaviorName: string ): IBehavior {
            return this._root.getBehavior( behaviorName );
        }

        /**
         * Callback that indicates this level has been activated.
         */
        public onLevelActivated(): void {
            let message = new Message();
            message.code = SystemMessage.CANVAS_REPOSITION;
            this.onMessage( message );
        }

        /**
         * Callback that indicates this level has been deactivated.
         */
        public onLevelDeactivated(): void {
        }

        /**
         * Sets the asset sets which are required to be loaded before load() is called on this level.
         * @param entries The list of asset sets which must be loaded before load() is called on this level.
         */
        protected setAssetDependencies( entries: any[] ): void {
            if ( entries && entries.length > 0 ) {

                AssetManager.activateAssetSets( entries, true );

                this.checkPreloaderRequirements();
                if ( !this._assetsLoaded ) {
                    this.subscribe( AssetManager.Messages.AssetSetLoaded, this.onMessage.bind( this ) );
                }
            }
        }

        /**
         * Sets a list of messages to be subscribed to.
         * @param msgList The list of messages to be subscribed to.
         */
        protected setMessageList( msgList: string[] ) {
            this._messageList = msgList;
        }

        /**
         * Listens for asset set completion to know when the level is done preloading.
         * @param message The received message.
         * @returns TRUE if the message was handled
         */
        protected onAssetSetLoaded( message: Message ): boolean {
            if ( !this._assetsLoaded ) {
                this.checkPreloaderRequirements();
                if ( this._assetsLoaded ) {
                    this.unsubscribe( AssetManager.Messages.AssetSetLoaded );
                }
                return true;
            }
            return false;
        }

        /**
         * Checks the preloader requirements for a level
         */
        private checkPreloaderRequirements(): void {
            this._assetsLoaded = true;
            if ( this._levelConfiguration.assetSets ) {

                let setList: string[] = ( this._levelConfiguration.assetSets as string[] );

                if ( setList && ( setList.length > 0 ) ) {
                    let i = 0;
                    while ( i < setList.length ) {
                        let setId = setList[i];
                        if ( AssetManager.isAssetSetLoaded( setId ) ) {
                            setList.splice( i, 1 );
                        } else {
                            i++;
                        }
                    }

                    if ( setList.length > 0 ) {
                        this._assetsLoaded = false;
                    }
                }

                this._levelConfiguration.assetSets = ( this._assetsLoaded ? undefined : setList );
            }
        }

        /**
         * Listens for orientation change messages and calls the root device override
         * @param message The message containing the new orientation.
         * @returns True if the message was handled, meaning this behavior had configured data for the new orientation.
         */
        private onOrientationChanged( message: IMessage ): boolean {
            if ( this._root !== undefined ) {
                this._root.handleDeviceOverride( message.parcel );
                return true;
            }

            return false;
        }

        /**
         * Parses the config file that defines this level, including the generation of components and behaviors.
         */
        private processConfiguration(): void {

            // Extract components. NOTE: not just setting it to this._components here because a derived class might manually add components first.
            const components = ComponentManager.getComponentsFromConfiguration( this._levelConfiguration );

            // Extract behaviors. NOTE: not just setting it to this._components here because a derived class might manually add components first.
            const behaviors = BehaviorManager.getBehaviorsFromConfiguration( this._levelConfiguration );

            // Attempt the creation of object pools first. Objects in that pool are created at this time, but are ultimately initialized 
            // and loaded at the same time as all other components since they are part of the scene.
            if ( this._levelConfiguration.scene !== undefined && this._levelConfiguration.scene.objectPools !== undefined ) {
                for ( let op in this._levelConfiguration.scene.objectPools ) {
                    if ( this._levelConfiguration.scene.objectPools.hasOwnProperty( op ) ) {
                        let poolConfig = this._levelConfiguration.scene.objectPools[op];
                        let config: GameObjectPoolConfig = new GameObjectPoolConfig();
                        config.populateFromJson( poolConfig );

                        if ( this._objectPools[config.name] !== undefined ) {
                            throw new Error( `A game object pool named '${config.name}' already exists in this level.` );
                        }

                        this._objectPools[config.name] = new GameObjectPool( config, this._root );

                        // create the objects in the pool
                        this._objectPools[config.name].initialize();
                    }
                }
            }

            Zen.Engine.registerComponentDefinitions( components );
            Zen.Engine.registerBehaviorDefinitions( behaviors );

            // Objects
            GameObjectManager.attachObjectsFromConfiguration( this._levelConfiguration, this._root );
        }

        private addObjectToParentObject( object: IGameObject, parentObjectName: string ) {
            if ( this.getObject( object.name ) !== undefined ) {
                throw new Error( "Failed to add a game object named '" + object.name + "' because there is already an object in the level with that name." );
            }

            if ( parentObjectName === undefined ) {
                this._root.addChild( object );
            } else {
                let parent = this.root.getObject( parentObjectName );
                if ( parent === undefined ) {
                    throw new Error( "Unable to add a game object to object named '" + parentObjectName + "' as an object with that name was not found." );
                } else {
                    parent.addChild( object );
                }
            }
        }
    }
}