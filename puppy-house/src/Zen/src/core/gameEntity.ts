/// <reference path="baseNameable.ts" />

module Zen {

    /**
     * Represents a basic game entity, which provides common properties and behaviours for all objects to be represented in the world.
     */
    export abstract class GameEntity extends BaseNameable implements IGameEntity, ISignalListener {

        /** The configuration for this entity. */
        protected _config: IGameEntityConfig;

        /** The behavior names for this entity. */
        protected _behaviorNames: string[] = [];

        /** The behaviors for this entity. */
        protected _behaviors: IBehavior[] = [];

        /** Indicates whether this entity has been loaded. */
        protected _isLoaded: boolean = false;

        /** Indicates whether this entity is visible. */
        protected _isVisible: boolean = true;

        /** Indicates whether this entity is active. */
        protected _isActive: boolean = true;

        /** The level that contains this entity. */
        protected _level: ILevel;

        /** The signal dictionary for this entity. */
        protected _signalDictionary: SignalDictionary = {};

        /** Gets or sets any user-provided object reference. */
        public userData: any;

        /**
         * Creates a new instance of a game entity.
         * @param config The configuration to be used with this entity.
         */
        public constructor( config: IGameEntityConfig ) {
            super( config.name );

            // naming may be handled in ancestor's constructor (even if null or blank is sent) so we will check the name attribute and throw an error
            // if that is not set and has not been set by an ancestor
            if ( !this.name ) {
                throw new Error( "GameEntity requires name to be present." );
            } else {
                // set the name field of the config -- if it was included in the config,
                // it will be the same if not and it gets here there will be a valid name to use in the local _config
                config.name = this.name;
            }

            this._config = config;

            this.userData = config.userData;
            if ( config.isActive !== undefined ) {
                this.isActive = config.isActive;
            }

            if ( config.isVisible !== undefined ) {
                this._isVisible = config.isVisible;
            }

            if ( config.behaviors !== undefined ) {
                this._behaviorNames = config.behaviors;
            }

            this._signalDictionary[SignalType.HANDLE_DEVICE_OVERRIDE] = new BaseSignal();
            this._signalDictionary[SignalType.ON_LOAD] = new BaseSignal();
        }

        /**
         * Clean up any references when destroyed
         */
        public destroy(): void {

            // Tell all attached behaviors to self destruct
            if ( this._behaviors ) {
                for ( let i = 0; i < this._behaviors.length; i++ ) {
                    this._behaviors[i].destroy();
                    this._behaviors[i] = undefined;
                }
                this._behaviors = undefined;
            }
            this._behaviorNames = undefined;
            this._config = undefined;
            this._level = undefined;

            if ( this._signalDictionary !== undefined ) {
                for ( let key in this._signalDictionary ) {
                    if ( this._signalDictionary[key] !== undefined ) {
                        this._signalDictionary[key].destroy();
                        this._signalDictionary[key] = undefined;
                    }
                }
                this._signalDictionary = undefined;
            }

            super.destroy();
        }

        /**
         * Indicates whether this entity is currently active. Inactive components do not update. Default: true
         */
        public get isActive(): boolean {
            return this._isActive;
        }

        /**
         * Sets whether this entity is currently active. Inactive components do not update.
         */
        public set isActive( value: boolean ) {
            value = Boolean( value );
            if ( value !== this._isActive ) {
                this._isActive = value;
                this.onActivatedChanged();
            }
        }

        /**
         * Gets if this entity is visible.
         */
        public get isVisible(): boolean {
            return this._isVisible;
        }

        /**
         * Sets if this entity is visible.
         * @param value A value indicating if this entity should be visible.
         */
        public set isVisible( value: boolean ) {
            value = Boolean( value );
            if ( value !== this._isVisible ) {
                this._isVisible = value;
                this.onVisibilityChanged();
            }
        }

        /**
         * Indicates whether this component has been loaded.
         */
        public get isLoaded(): boolean {
            return this._isLoaded;
        }

        /**
         * Gets the level containing this entity.
         */
        public get level(): ILevel {
            return this._level;
        }

        /**
         * Sets the level containing this entity.
         */
        public set level( value: ILevel ) {
            this._level = value;
        }

        /**
         * Gets a list of behaviors linked to this entity.
         * Read only, do NOT edit this collection array directly.
         */
        public get behaviors(): IBehavior[] {
            return this._behaviors;
        }

        /**
         * Performs initialization and linking routines on this entity.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            for ( let b of this._behaviorNames ) {

                if ( behaviors[b] === undefined ) {
                    // This previously was an error, but creation conditionals allow for behaviors to not exist.
                    continue;
                }

                let behavior = behaviors[b].clone();
                this.addBehavior( behavior );
                behavior.initialize( this, components, behaviors );
            }
        }

        /**
         * Performs load procedures on this entity.
         */
        public load(): void {
            this._isLoaded = true;
            this._signalDictionary[SignalType.ON_LOAD].emit( this );
        }

        /**
         * Performs unload procedures on this entity.
         */
        public unload(): void {
            this._isLoaded = false;
        }

        /**
         * Performs logic which must be run before the first update on this entity.
         */
        public preupdate(): void {
            for ( const behavior of this._behaviors ) {
                behavior.preupdate();
            }
        }

        /**
         * Performs update routines on this entity.
         * @param dt The delta time in seconds since the last update frame.
         */
        public update( dt: number ): void {
            for ( let b of this.behaviors ) {
                b.update( dt );
            }
        }

        /**
         * Adds a behavior to this entity. Behaviors should typically be added in the level load() method.
         * @param object The behavior to add to this entity.
         */
        public addBehavior( behavior: IBehavior ): void {
            behavior.owner = this;
            this._behaviors.push( behavior );
        }

        /**
         * Removes the given behavior from this entity.
         * @param behavior The behavior instance to remove from entity.
         */
        public removeBehavior( behavior: IBehavior ): void {
            let index = this._behaviors.indexOf( behavior );
            if ( index !== - 1 ) {
                this._behaviors.splice( index, 1 );
            } else {
                zenDiagnostics.error( "Unable to remove behavior from entity, not found. " + this.name + "--" + behavior.name );
            }

            behavior.owner = undefined;
        }

        /**
         * Removes all behaviors from this entity.
         */
        public removeAllBehaviors(): void {
            while ( this._behaviors.length > 0 ) {
                this.removeBehavior( this._behaviors[0] );
            }
        }

        /**
         * Gets a behavior with the given name from this entity.
         * @param behaviorName The name of the behavior to search for.
         * @returns The found behavior if it exists; otherwise, undefined.
         */
        public getBehavior( behaviorName: string ): IBehavior {
            for ( let behavior of this._behaviors ) {
                if ( behavior.name === behaviorName ) {
                    return behavior;
                }
            }
            return undefined;
        }

        /**
         * Gets the first behavior of the given type attached to this entity.
         * @param type The type of the behavior to find. Must be a class extending BaseBehavior.
         * @returns The first behavior of type T found on this entity, or undefined if none are found.
         */
        // tslint:disable-next-line:completed-docs
        public getBehaviorOfType<T extends BaseBehavior>( type: { prototype: T } ): T {
            for ( let behavior of this._behaviors ) {
                if ( behavior instanceof ( type as any ) ) {
                    return ( behavior as T );
                }
            }
            return undefined;
        }

        /**
         * Gets all behaviors of the given type attached to this entity.
         * @param type The type of the behaviors to find. Must be a class extending BaseBehavior.
         * @returns The behaviors of type T found on this entity, or undefined if none are found.
         */
        // tslint:disable-next-line:completed-docs
        public getBehaviorsOfType<T extends BaseBehavior>( type: { prototype: T } ): T[] {
            const foundBehaviors: T[] = [];
            for ( let behavior of this._behaviors ) {
                if ( behavior instanceof ( type as any ) ) {
                    foundBehaviors.push( behavior as T );
                }
            }
            return ( ( foundBehaviors.length > 0 ) ? foundBehaviors : undefined );
        }

        /**
         * Triggers a behavior with the given name.
         * @param behaviorName The name of the behavior to be triggered.
         * @param userData Custom user data to provide to the trigger.
         */
        public triggerBehaviorNamed( behaviorName: string, userData: any ): void {
            let behavior = this.getBehavior( behaviorName );
            if ( behavior !== undefined ) {
                behavior.trigger( userData );
            } else {
                throw new Error( `Unable to trigger behavior named '${behaviorName}' because it was not found.` );
            }
        }

        /**
         * Handle device overrides. This should only be called from the root game entity as
         * it recursivly iterates over children to insure proper order
         * @param deviceOverride The device overrides for mobile.
         */
        public handleDeviceOverride( deviceOverride: any ): void {

            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );
            if ( orientationConfig !== undefined ) {
                // For FS text containers, handle visibility in a custom way so that
                // orientation changes cannot incorrectly show both intro and summary
                // banners at the same time.
                const isFSTextContainer = this.name && (
                    this.name.indexOf( "freeSpinsTextsContainer" ) >= 0 ||
                    this.name.indexOf( "FSIntroTextsSpine" ) >= 0 ||
                    this.name.indexOf( "FSSummaryTextsSpine" ) >= 0
                );
                
                if ( isFSTextContainer ) {
                    // Free‑spins intro/summary text visibility is controlled by their
                    // own behaviors (e.g. visibleDuringFreeSpinsStarted, forceShowDuringSummary,
                    // FreeSpinsTextRefreshStateBehavior). Orientation changes should NOT
                    // override that logic, otherwise both intro and summary texts can
                    // become visible at the same time.

                    // Still make sure that when we're not in any free‑spins state,
                    // these containers stay hidden on base game.
                    const gameState = Zen.DataManager.getValue<string>(
                        Zen.Slots.GameServiceData.GAME_STATE
                    );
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

                    if ( !isInFreeSpinsState ) {
                        // Force hidden on base / non‑FS states.
                        this.isVisible = false;
                    }

                    // Apply other non‑visibility fields normally (do NOT touch isVisible here).
                    const fieldsToCheckForFs = ["isActive", "name", "tag", "userData"];
                    for ( const field of fieldsToCheckForFs ) {
                        if ( orientationConfig[field] !== undefined ) {
                            this[field] = orientationConfig[field];
                        }
                    }
                } else {
                    // For non‑FS containers, apply all overrides normally (including isVisible).
                    const fieldsToCheck = ["isActive", "isVisible", "name", "tag", "userData"];
                    for ( const field of fieldsToCheck ) {
                        if ( orientationConfig[field] !== undefined ) {
                            this[field] = orientationConfig[field];
                        }
                    }
                }
            }
        }

        /**
         * Register the listener function that will be called on emit
         * @param signalType The signal type to register to
         * @param func  The function callback that will be called on signals emit
         */
        public registerListener( signalType: SignalType, parent: ISignalListener, func: Function ): void {
            if ( this._signalDictionary[signalType] !== undefined ) {
                this._signalDictionary[signalType].registerListener( parent, func );
            }
        }

        /**
         * Unregister the listener function that will be called on emit
         * @param signalType The signal type to unregister from
         * @param func  The function callback that will be unregistered
         */
        public unregisterListener( signalType: SignalType, parent: ISignalListener ): void {
            if ( this._signalDictionary[signalType] !== undefined ) {
                this._signalDictionary[signalType].unregisterListener( parent );
            }
        }

        /**
         * Clones this entity, standing it up with a fresh instance of it using the same configuration.
         */
        public abstract clone(): GameEntity;

        // /**
        //  * Returns a rectangle containing the bounds of the object this GameEntity
        //  * encapsulates. Override this to call the associated adapter method for
        //  * calculating or returning the canvas bounds of the displayable object
        //  * if needed.
        //  * Default return value is a new empty rectangle.
        //  * @returns Rectangle
        //  */
        // public getAdapterBounds(): Rectangle {

        //     // NOTE: Not sure why this was here but it seems completely useless. Investigate its purpose and removal.
        //     return new Rectangle();
        // }

        // /**
        //  * Returns a rectangle containing the bounds of the object this GameEntity
        //  * encapsulates. Override this to call the associated adapter method for
        //  * calculating or returning the canvas bounds of the displayable object
        //  * if needed.
        //  * Default return value is a new empty rectangle.
        //  * @returns Rectangle
        //  */
        // public getAdapterLocalBounds(): Rectangle {

        //     // NOTE: Not sure why this was here but it seems completely useless. Investigate its purpose and removal.
        //     return new Rectangle();
        // }

        /**
         * Get the device override config for a specific override (portrait | landscape)
         * @param deviceOverride The device overrides for mobile.
         */
        protected getDeviceOverrideConfig( deviceOverride: any ): any {
            let deviceInformation = DeviceCapabilities.getDeviceInformation();
            if ( deviceInformation.deviceType !== Zen.DeviceType.DESKTOP ) {
                if ( Zen.Utilities.exists( this._config.deviceOverrides ) && Zen.Utilities.exists( this._config.deviceOverrides.mobile ) ) {
                    return this._config.deviceOverrides.mobile[deviceOverride];
                }
            }

            return undefined;
        }

        /**
         * Called when the activated state has been changed.
         */
        protected onActivatedChanged(): void { }

        /**
         * Called when visibility has been changed.
         */
        protected onVisibilityChanged(): void { }

        /**
         * Copies values from the source entity to this entity.
         * @param source The source entity to copy from.
         */
        protected copyFrom( source: IGameEntity ): void {
            this.name = source.name;
            this.isActive = source.isActive;
            this.userData = source.userData;
            this._isLoaded = source.isLoaded;

            for ( let behavior of source.behaviors ) {
                this.addBehavior( behavior.clone() );
            }

            // NOTE: This cast is not ideal, but for now it is better than having
            // to add something to the interface to get the behaviour names explicitly.
            this._behaviorNames = ArrayUtilities.clone( ( source as GameEntity )._behaviorNames );
        }

        /**
         * Clones values from the source entity to this entity.
         * @param source The source entity to clone from.
         */
        protected cloneFrom( source: IGameEntity ): void {
            this.name = source.name;
            this.userData = source.userData;
            this._behaviorNames = ArrayUtilities.clone( ( source as GameEntity )._behaviorNames );

            for ( let behavior of source.behaviors ) {
                this.addBehavior( behavior.clone() );
            }
        }
    }
}