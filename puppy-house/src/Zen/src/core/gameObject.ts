/// <reference path="../../interfaces/core/IGameObject.ts" />
/// <reference path="../../interfaces/components/IComponent.ts" />
/// <reference path="../utils/diagnostics.ts" />

module Zen {

    /**
     * Base game object class. Game objects exist in the world and are typically added to levels. They can be parented to other
     * objects or contain children of their own. Furthermore, they may have components added to them which may be rendered, such
     * as sprites, movie clips, etc.
     */
    export class GameObject extends GameEntity implements IGameObject {

        private _deferredChildren: IGameObject[] = [];

        /** Indicates if this object is enabled. */
        protected _isEnabled: boolean;

        /** The parent of this object */
        protected _parent: IGameObject;

        /** The internal container object. */
        protected _container: IContainerObject;

        /** The children of this object. */
        protected _children: IGameObject[] = [];

        /** The components of this object. */
        protected _components: IComponent[] = [];

        /** The clipping area component of this object. Default: undefined */
        protected _clipObjectComponent: IClippingObjectComponent = undefined;

        /** The sprite mask component of this object. Default: undefined */
        protected _spriteMaskComponent: ISpriteComponent = undefined;

        /** The list of asset dependencies of this object. */
        protected _assetDependencies: string[];

        /** Indicates if this object's load is pending. */
        protected _isLoadPending: boolean = false;

        /** Has preupdate attempted to execute before load has completed. */
        protected _isPreupdatePending: boolean = false;

        /** The component dictionary to be used during initialization. */
        protected _componentDictionary: ComponentDictionary;

        /** The behaviour dictionary to be used during initialization. */
        protected _behaviorDictionary: BehaviorDictionary;

        /**
         * Constructs an instance of a game object.
         * @param config The configuration object for this game object.
         * @param tag The tag to be used for this instance. Optional.
         */
        public constructor( config: GameObjectConfig ) {
            super( config );

            this._isEnabled = config.isEnabled;
            this._parent = undefined;
            this._container = RenderManager.getRenderer().getContainer();
            this._container.name = this.name;
            this.alpha = config.alpha;
            this.pivot = config.pivot;
            this.transform.copyFrom( config.transform );

            if ( config.assetDependencies !== undefined ) {
                this._assetDependencies = config.assetDependencies.slice();
                this.scanDependencies();
                if ( this._assetDependencies !== undefined ) {
                    for ( let asset of this._assetDependencies ) {
                        this.subscribe( AssetManager.Messages.AssetLoaded + ":" + asset, this.checkAssetDependencies.bind( this ) );
                        this.subscribe( AssetManager.Messages.AssetSetLoaded + ":" + asset, this.checkAssetDependencies.bind( this ) );
                    }
                }
            }

        }

        /**
         * Sets this game object to a destroyed state.
         */
        public destroy(): void {

            if ( this._children ) {
                while ( this._children.length > 0 ) {
                    this._children[0].destroy();
                }

                this._children.length = 0;
            }

            // Clipping area is a cloned copy and must be destroyed explicitly.
            if ( this._clipObjectComponent !== undefined ) {
                this._clipObjectComponent.destroy();
                this._clipObjectComponent = undefined;
            }

            // Must be destroyed explicitly.
            if ( this._spriteMaskComponent !== undefined ) {
                this._spriteMaskComponent.destroy();
                this._spriteMaskComponent = undefined;
            }

            // Remove this way because they are meant for partial removals, not full destruction.
            // for ( let i = 0; i < this._components.length; i++ ) {
            //     this._components[i].destroy();
            //     this._components[i] = undefined;
            // }
            // this._components = undefined;

            if ( this._components ) {
                let comp: Zen.IComponent;
                for ( comp of this._components ) {
                    comp.destroy();
                }
                this._components.length = 0;
            }

            // Children call removeChild on parent as they are destroyed
            if ( this._parent !== undefined ) {

                // Destroy self on removal.
                this._parent.removeChild( this, true );
            }

            // wait to clear this._children until removeChild finishes
            // this._children = undefined;

            // _container is made in constructor
            if ( this._container ) {
                this._container.destroy();
                this._container = undefined;
            }

            this._componentDictionary = undefined;
            this._behaviorDictionary = undefined;

            this._assetDependencies = undefined;
            this._isLoadPending = false;

            // Clean up identifiable indices
            super.destroy();
        }

        /**
         * Gets the alpha transparency of this game object.
         */
        public get alpha(): number {
            return this.container.alpha;
        }

        /**
         * Sets the alpha transparency of this game object.
         */
        public set alpha( value: number ) {
            this.container.alpha = value;
        }

        /**
         * Gets the children this parent game object contains. Do NOT edit this collection array directly.
         */
        public get children(): IGameObject[] {
            return this._children;
        }

        /**
         * Gets list of components associated with this game object.
         * Read only, do NOT edit this collection array directly.
         */
        public get components(): IComponent[] {
            return this._components;
        }

        /**
         * Gets the enabled state for the game object. A disabled UI game object does not publish
         * user interactivity events such as mouse clicks.
         */
        public get isEnabled(): boolean {
            return this._isEnabled;
        }

        /**
         * Gets the enabled state for the game object. A disabled UI game object does not publish
         * user interactivity events such as mouse clicks.
         */
        public set isEnabled( value: boolean ) {
            value = Boolean( value );
            if ( value !== this._isEnabled ) {
                this._isEnabled = value;
                this.onEnabledChanged();
            }
        }

        /**
         * Gets the game object's pivot.
         * @returns This game object's current pivot.
         */
        public get pivot(): Zen.Vector3 {
            return this._container.pivot;
        }

        /**
         * Sets the pivot to the provided vector.
         */
        public set pivot( newPivot: Zen.Vector3 ) {
            this._container.pivot = newPivot;
        }

        /**
         * Gets the current transform, which contains position, scale, and rotation properties.
         * @returns This game object's current transform.
         */
        public get transform(): Zen.Transform {
            return this._container.transform;
        }

        /**
         * Sets the transform to the one provided.
         */
        public set transform( transform: Zen.Transform ) {
            this._container.transform.copyFrom( transform );
        }

        /**
         * Gets the container object from this game object.
         */
        public get container(): IContainerObject {
            return this._container;
        }

        /**
         * Set the clipping area component object. This does not init/load the component.
         */
        public set clippingAreaComponent( clip: IClippingObjectComponent ) {
            this._clipObjectComponent = clip;
        }

        /**
         * Gets the parent this game object was added to.
         */
        public getParent(): IGameObject {
            return this._parent;
        }

        /**
         * Sets the parent this game object should be a child of.
         * @param parent The game object this game object should be a child of
         */
        public setParent( parent: IGameObject ): void {
            if ( parent !== undefined ) {
                if ( this._parent !== undefined ) {
                    this._parent.removeChild( this );
                }
            }
            this._parent = parent;
        }

        /**
         * Performs initialization and component linking operations.
         * @param components The dictionary of components to link against.
         * @param behaviors The dictionary of behaviors to link against.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {

            this._componentDictionary = components;
            this._behaviorDictionary = behaviors;

            // Link components.
            for ( let c of ( this._config as IGameObjectConfig ).components ) {
                if ( components[c] === undefined ) {
                    // This previously was an error, but creation conditionals allow for components to not exist.
                    continue;
                }
                let comp = components[c].clone() as IComponent;
                this.addComponent( comp );

                // Initialization after addition means initialize() can look at its parent.
                comp.initialize( components, behaviors );
            }

            for ( let c of this._children ) {
                c.initialize( components, behaviors );
            }

            let config = this._config as GameObjectConfig;

            if ( config.spriteMaskComponent !== undefined ) {
                if ( components[config.spriteMaskComponent] !== undefined ) {
                    this._spriteMaskComponent = components[config.spriteMaskComponent].clone() as ISpriteComponent;
                    this._spriteMaskComponent.gameObject = this;
                    this._spriteMaskComponent.initialize( components, behaviors );
                } else {
                    throw new Error( "Component not found during linking phase: " + config.spriteMaskComponent );
                }
            }

            super.initialize( components, behaviors );
        }

        /**
         * Performs loading routines on this game object. A loaded game object has its components ready for rendering.
         * The engine loads game objects automatically when a level is loaded.
         * NOTE: It is prepefered NOT to load/unload game objects directly by game code. If this is done, it is
         * the responsibility of the developer to prevent memory leaks.
         */
        public load(): void {

            if ( this._assetDependencies !== undefined ) {
                this._isLoadPending = true;
                return;
            }

            for ( let c of this._components ) {
                if ( !c.isLoaded ) {
                    c.load();
                }
            }

            // If any children were deferred from being added (i.e added before this load method was called), load them now.
            if ( this._deferredChildren.length > 0 ) {
                for ( let c of this._deferredChildren ) {
                    this.doAddChild( c );
                    c.initialize( this._componentDictionary, this._behaviorDictionary );
                }
                this._deferredChildren.length = 0;
            }

            for ( let c of this._children ) {
                c.load();
            }

            if ( this._clipObjectComponent !== undefined ) {
                this._clipObjectComponent.load();
                this._container.setClippingObject( this._clipObjectComponent.clippingObject );
            }

            if ( this._spriteMaskComponent !== undefined ) {
                this._spriteMaskComponent.load();
                this.container.setSpriteMask( this._spriteMaskComponent.sprite );
            }

            super.load();
        }

        /**
         * Performs unloading routines on this game object. An unloaded game object releases rendering or other resources.
         * The engine unloads game objects automatically when a level is unloaded.
         * NOTE: It is prepefered NOT to load/unload game objects directly by game code. If this is done, it is
         * the responsibility of the developer to prevent memory leaks.
         */
        public unload(): void {

            // Unload children.
            for ( let c of this._children ) {
                c.unload();
            }

            // Unload components.
            for ( let c of this._components ) {
                c.unload();
            }

            super.unload();
        }

        /**
         * Invoked after the game object is loaded and one frame before the update cycle begins.
         */
        public preupdate(): void {
            if ( !this._isLoaded ) {
                this._isPreupdatePending = true;
                return;
            }

            super.preupdate();

            for ( let c of this._components ) {
                c.preupdate();
            }

            for ( let c of this._children ) {
                c.preupdate();
            }

            this._isPreupdatePending = false;
        }

        /**
         * Called every frame, updating this game object and all its components. Recursively updates
         * child objects as well.
         * @param dt The delta time since the last frame in seconds.
         */
        public update( dt: number ): void {
            if ( this.container.isVisible !== this._isVisible ) {
                this.container.isVisible = this._isVisible;
            }

            if ( !this.isActive || !this.isLoaded ) {
                return;
            }

            super.update( dt );

            for ( let c of this._components ) {
                if ( c.isActive ) {
                    c.update( dt );
                }
            }

            for ( let c of this._children ) {
                c.update( dt );
            }
        }

        /**
         * Makes a clone of this game object and its components. You must override the copy
         * method to perform the copying.
         * NOTE: Any components will be uninitialized and should have initialize() called on them.
         * NOTE: Copied object is automatically added to this object's parent.
         */
        public clone(): GameObject {
            let clone = new GameObject( this._config as GameObjectConfig );
            for ( let c of this.children ) {
                clone.addChild( c.clone() as IGameObject );
            }

            for ( let c of this.components ) {
                clone.addComponent( c.clone() as IComponent );
            }

            clone._isVisible = this._isVisible;
            clone._isLoaded = false;
            clone.isActive = this.isActive;
            clone.isEnabled = this.isEnabled;

            clone.cloneFrom( this );

            return clone;
        }

        /**
         * Dumps some useful diagnostics info to the console.
         */
        public debugDumpInfo(): void {
            this.doDebugDumpInfo( 0 );

            zenDiagnostics.info( "-----------" );
            // TODO: Track this another way.
            // zenDiagnostics.info( "Game Objects Count: " + GameObject.m_debugGameObjectsCount );
            // zenDiagnostics.info( "Game Components Count: " + GameObject.m_debugComponentsCount );
            zenDiagnostics.info( "-----------" );
        }

        /**
         * Adds a game object as a child to this game object. Game objects and components should typically be added in
         * the level load() method. Game object names must be unique.
         * @param object The game object to add to this game object.
         */
        public addChild( object: IGameObject ): void {
            if ( this._isLoaded ) {
                this.doAddChild( object );
            } else {
                this._deferredChildren.push( object );
            }
        }

        /**
         * Removes the given game object from this game object.
         * @param object The game object instance to remove from this object.
         * @param unload Indicates if the game object and its components are to be unloaded upon removal. Default: false
         */
        public removeChild( object: IGameObject, unload: boolean = false ): boolean {
            let modified: boolean = false;

            // Look for among children
            let index = this._children.indexOf( object );
            if ( index !== -1 ) {
                object.setParent( undefined );
                object.level = undefined;
                this._children.splice( index, 1 );
                this.container.removeChild( object.container );
                if ( unload ) {
                    if ( object.isLoaded ) {
                        object.unload();
                    }
                }
                modified = true;
            } else {
                // Look for among children's children
                for ( let c of this._children ) {
                    modified = c.removeChild( object, unload );
                    if ( modified ) {
                        break;
                    }
                }
            }
            return modified;
        }

        /**
         * Removes all child game objects from this game object.
         * @param unload Indicates if all game objects and their components are to be unloaded upon removal. Default: false
         */
        public removeAllChildren( unload: boolean = false ): void {
            while ( this._children.length > 0 ) {
                let obj: IGameObject = this._children[0];
                this.removeChild( obj, unload );
            }
        }

        /**
         * Gets a game object with the given name from this instance or its decedents (children and children's children etc).
         * @param objectName The name of the object to search for.
         * @returns The found game object if it exists; otherwise, undefined.
         */
        public getObject( objectName: string ): IGameObject {
            if ( this.name === objectName ) {
                return this;
            }
            for ( let c of this.children ) {
                let foundObj = c.getObject( objectName );
                if ( foundObj !== undefined ) {
                    return foundObj;
                }
            }

            return undefined;
        }

        /**
         * Adds a game component to this object. Components are typically added in the level load() method.
         * @param component The game component to add.
         */
        public addComponent( component: IComponent ): void {
            component.gameObject = this;
            component.level = this.level;
            this._components.push( component );
        }

        /**
         * Removes the specified game component from this game object.
         * @param component The component to be removed.
         * @param unload Indicates whether the component is to be unloaded.
         */
        public removeComponent( component: IComponent, unload: boolean = false ): void {
            let index = this._components.indexOf( component );
            if ( index !== - 1 ) {
                this._components.splice( index, 1 );
            } else {
                zenDiagnostics.error( "Unable to remove component from game object, not found. " + this.name + "--" + component.name );
            }

            if ( unload && component.isLoaded ) {
                component.unload();
            }
            component.gameObject = undefined;
        }

        /**
         * Removes all components from this game object, optionally unloading them in the process.
         * @param unload Indicates whether to unload components while removing them. Default: false.
         */
        public removeAllComponents( unload: boolean = false ): void {
            while ( this._components.length > 0 ) {
                let component: IComponent = this._components[0];
                this.removeComponent( component, unload );
            }
        }

        /**
         * Gets a reference to the given game component, by name.  First match is returned. Also searches within
         * children by default.
         * @param componentName The name of game component you want to retrieve.
         * @param recursive Optional. If true, children are also searched for the component. Default true.
         * @returns The found component if it exists; otherwise, undefined.
         */
        public getComponentByName<T extends IComponent>( componentName: string, recursive: boolean = true ): T {
            for ( const component of this._components ) {
                if ( component.name === componentName ) {
                    return component as T;
                }
            }

            // Check children
            if ( recursive ) {
                for ( const child of this._children ) {
                    const component = child.getComponentByName( componentName, recursive );
                    if ( component !== undefined ) {
                        return component as T;
                    }
                }
            }

            return undefined;
        }

        /**
         * Gets the first component of the given type attached to this game object.
         * @param type The type of the component to find. Must be a class extending BaseComponent.
         * @returns The first component of type T found on this game object, or undefined if none are found.
         */
        // tslint:disable-next-line:completed-docs
        public getComponentOfType<T extends BaseComponent>( type: { prototype: T } ): T {
            for ( let component of this._components ) {
                if ( component instanceof ( type as any ) ) {
                    return ( component as T );
                }
            }
            return undefined;
        }

        /**
         * Gets all components of the given type attached to this game object.
         * @param type The type of the components to find. Must be a class extending BaseComponent.
         * @returns The components of type T found on this game object, or undefined if none are found.
         */
        // tslint:disable-next-line:completed-docs
        public getComponentsOfType<T extends BaseComponent>( type: { prototype: T } ): T[] {
            const foundComponents: T[] = [];
            for ( let component of this._components ) {
                if ( component instanceof ( type as any ) ) {
                    foundComponents.push( component as T );
                }
            }
            return ( ( foundComponents.length > 0 ) ? foundComponents : undefined );
        }

        /**
         * Gets the world transform, which is only available after the first render cycle.
         * This means that the actual world transform values can be queried after the first
         * game object update, but not before that (during .load(), .preupdate()).
         * Additionaly, it is important to note that the scale returned within the world
         * transform will reflect any scaling applied to the parent game objects AND the
         * scaling applied to the scene root as a result of screen resizing.
         */
        public getWorldTransform(): Zen.Transform {
            return this.container.getWorldTransform();
        }

        /**
         * Gets the browser transform, which is only available after the first render cycle.
         * This means that the actual world transform values can be queried after the first
         * game object update, but not before that (during .load(), .preupdate()).
         * This adds the render's HTMLCanvas position to the worlds transform
         */
        public getBrowserTransform(): Zen.Transform {
            return this.container.getBrowserTransform();
        }

        /**
         * Gets a behavior with the given name from this entity.
         * @param behaviorName The name of the behavior to search for.
         * @param recursive Optional. If true, children and components are also searched for the behavior. Default true.
         * @returns The found behavior if it exists; otherwise, undefined.
         */
        public getBehavior( behaviorName: string, recursive: boolean = true ): IBehavior {
            let behavior = super.getBehavior( behaviorName );
            if ( behavior !== undefined ) {
                return behavior;
            }

            if ( recursive ) {

                // Check components
                for ( const component of this._components ) {
                    behavior = component.getBehavior( behaviorName );
                    if ( behavior !== undefined ) {
                        return behavior;
                    }
                }

                // Check children
                for ( const child of this._children ) {
                    behavior = child.getBehavior( behaviorName, recursive );
                    if ( behavior !== undefined ) {
                        return behavior;
                    }
                }
            }

            return undefined;
        }

        /**
         * Changes the position of an existing child in the display object container.
         * @param object    The child DisplayObject instance for which you want to change the index number.
         * @param index     The resulting index number for the child display object.
         */
        public setChildIndex( object: IGameObject, index: number ): void {
            let currentIndex = this._children.indexOf( object );
            if ( currentIndex !== -1 ) {
                const child = this._children.splice( currentIndex, 1 )[0];
                this._children.splice( index, 0, child );
                this._container.setChildIndex( child.container, index );
            } else {
                zenDiagnostics.warn( "Attempted to set index of a child that did not exist on the parent: " + object.name + " to index " + index );
            }
        }

        /**
         * Handle orientation changes. This should only be called from the root game entity as
         * it recursivly iterates over children to insure proper order
         * @param deviceOverride The overrides for mobile.
         */
        public handleDeviceOverride( deviceOverride: any ): void {

            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );
            if ( orientationConfig !== undefined ) {

                // Merge transform components individually to preserve existing transform values.
                if ( orientationConfig.transform !== undefined ) {
                    if ( orientationConfig.transform.position !== undefined ) {
                        Zen.ObjectUtilities.deepMerge( this.transform.position, orientationConfig.transform.position, false );
                    }
                    if ( orientationConfig.transform.rotation !== undefined ) {
                        Zen.ObjectUtilities.deepMerge( this.transform.rotation, orientationConfig.transform.rotation, false );
                    }
                    if ( orientationConfig.transform.scale !== undefined ) {
                        Zen.ObjectUtilities.deepMerge( this.transform.scale, orientationConfig.transform.scale, false );
                    }
                }

                // For FS text containers, check game state before applying visibility/alpha overrides
                // This prevents FS text from appearing on base game during orientation changes
                const isFSTextContainer = this.name && (
                    this.name.indexOf( "freeSpinsTextsContainer" ) >= 0 ||
                    this.name.indexOf( "FSIntroTextsSpine" ) >= 0 ||
                    this.name.indexOf( "FSSummaryTextsSpine" ) >= 0
                );
                
                if ( isFSTextContainer ) {
                    const gameState = Zen.DataManager.getValue<string>(
                        Zen.Slots.GameServiceData.GAME_STATE
                    );
                    // Use string comparison instead of GameStates enum to avoid dependency
                    const isInFreeSpinsState = 
                        gameState === "FREE_SPINS_STARTED" ||
                        gameState === "SUPER_FREE_SPINS_STARTED" ||
                        gameState === "MAX_FREE_SPINS_STARTED" ||
                        gameState === "FREE_SPINS" ||
                        gameState === "SUPER_FREE_SPINS" ||
                        gameState === "MAX_FREE_SPINS" ||
                        gameState === "FREE_SPINS_COMPLETE" ||
                        gameState === "SUPER_FREE_SPINS_COMPLETE" ||
                        gameState === "MAX_FREE_SPINS_COMPLETE";
                    
                    // Only apply visibility/alpha overrides if in free spins state
                    if ( isInFreeSpinsState ) {
                        const fieldsToCheck = ["alpha", "isEnabled", "isListening"];
                        for ( const field of fieldsToCheck ) {
                            if ( orientationConfig[field] !== undefined ) {
                                this[field] = orientationConfig[field];
                            }
                        }
                    } else {
                        // On base game, ensure FS text containers stay hidden
                        if ( orientationConfig.isVisible !== undefined ) {
                            // Don't apply isVisible override on base game
                        } else {
                            // Apply other overrides but keep visibility controlled by behaviors
                            const fieldsToCheck = ["alpha", "isEnabled", "isListening"];
                            for ( const field of fieldsToCheck ) {
                                if ( orientationConfig[field] !== undefined ) {
                                    this[field] = orientationConfig[field];
                                }
                            }
                        }
                    }
                } else {
                    // For non-FS containers, apply all overrides normally
                    const fieldsToCheck = ["alpha", "isEnabled", "isListening"];
                    for ( const field of fieldsToCheck ) {
                        if ( orientationConfig[field] !== undefined ) {
                            this[field] = orientationConfig[field];
                        }
                    }
                }

                super.handleDeviceOverride( deviceOverride );
            }

            this._signalDictionary[SignalType.HANDLE_DEVICE_OVERRIDE].emit( deviceOverride );

            if ( this._children !== undefined ) {
                for ( let child of this._children ) {
                    child.handleDeviceOverride( deviceOverride );
                }
            }
        }

        /**
         * Called when the enabled state has been changed.
         */
        protected onEnabledChanged(): void {

        }

        /**
         * Called when the activated state has been changed.
         */
        protected onActivatedChanged(): void {

        }

        /**
         * Called when visibility has been changed.
         */
        protected onVisibilityChanged(): void {
            if ( Utilities.exists( this.container ) ) {
                this.container.isVisible = this._isVisible;
            }
        }

        /**
         * Returns a rectangle containing the screen bounds of the object this GameEntity
         * encapsulates if any.
         * @returns Rectangle
         */
        protected getAdapterBounds(): Rectangle {
            let bounds: Rectangle = this.container.getLocalBounds(); // NOTE: was getAdapterBounds()
            return new Rectangle( bounds.position, bounds.size );
        }

        /**
         * Returns a rectangle containing the bounds of the object this GameEntity
         * encapsulates. Override this to call the associated adapter method for
         * calculating or returning the canvas bounds of the displayable object
         * if needed.
         * Default return value is a new empty rectangle.
         * @returns Rectangle
         */
        protected getAdapterLocalBounds(): Rectangle {
            return new Rectangle();
        }

        private doDebugDumpInfo( treeLevel: number ): void {
            let prefix: string = "";

            for ( let i = 0; i < treeLevel; ++i ) {
                prefix += "-";
            }

            zenDiagnostics.info( prefix + "GO>" + this.name + ":" + this._components.length + ":" + this._children.length );
            // GameObject.m_debugGameObjectsCount++;

            for ( let c of this._components ) {
                zenDiagnostics.info( prefix + " CO>" + c.gameObject.name + ":" + c.name );
                // GameObject.m_debugComponentsCount++;
            }

            for ( let c of this._children ) {
                if ( c instanceof GameObject ) {
                    c.doDebugDumpInfo( treeLevel + 1 );
                }
            }
        }

        private setLevelRecursive( level: ILevel ): void {
            this._level = level;

            for ( let c of this._children ) {
                let child = c as GameObject;
                if ( child !== undefined ) {
                    child.setLevelRecursive( level );
                }
            }
        }

        private doAddChild( object: IGameObject ): void {
            if ( this.children.indexOf( object ) >= 0 ) {
                zenDiagnostics.warn( "GameObject::doAddChild '" + this.name + "' - Failed to add a game object named '" +
                    object.name + "' because it is already a child of " + this.name + "." );
                return;
            }
            object.setParent( this );
            object.level = this._level;
            this._children.push( object );
            this._container.addChild( object.container );
        }

        private scanDependencies(): void {
            if ( this._assetDependencies !== undefined ) {
                let index = 0;
                while ( index < this._assetDependencies.length ) {
                    let assetName = this._assetDependencies[index];
                    if ( AssetManager.isAssetLoaded( assetName ) || AssetManager.isAssetSetLoaded( assetName ) ) {
                        this._assetDependencies.splice( index, 1 );
                    } else {
                        index++;
                    }
                }
                if ( this._assetDependencies.length === 0 ) {
                    this._assetDependencies = undefined;
                }
            }
        }

        private checkAssetDependencies( msg: IMessage ): boolean {
            this.scanDependencies();
            if ( this._assetDependencies === undefined ) {
                if ( this._isLoadPending ) {
                    this._isLoadPending = false;
                    this.load();
                    if ( DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE ) {
                        this.handleDeviceOverride( DeviceCapabilities.getDeviceInformation().orientation );
                    }

                    if ( this._isPreupdatePending ) {
                        this.preupdate();
                    }
                }
            }
            return true;
        }
    }
}