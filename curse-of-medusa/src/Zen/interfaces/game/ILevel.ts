/// <reference path="../game/IGame.ts" />
/// <reference path="../../src/game/orientation.ts" />

module Zen {

    /**
     * Game level interface. A level holds game objects.
     */
    export interface ILevel {

        /**
         * The index of this level, used for sorting purposes.
         */
        index: number;

        /**
         * Gets the level name.
         */
        readonly name: string;

        /**
         * Gets the description of this level.
         */
        readonly description: string;

        /**
         * Gets the root game object for this level.
         */
        readonly root: IGameObject;

        /**
         * Indicates if a level is currently paused, not getting updates.
         */
        readonly isPaused: boolean;

        /**
         * Indicates if the level is currently flagged as being destroyed.
         */
        readonly isDestroyed: boolean;

        /**
         * Gets the current active state
         */
        readonly isActivated: boolean;

        /**
         * Gets flag value indicating if the scene is currently visible or not.
         */
        readonly isVisible: boolean;

        /**
         * Gets flag value indicating if the level is loaded or not.
         */
        readonly isLoaded: boolean;

        /**
         * Returns the dictionary of object pools for this level.
         */
        readonly gameObjectPools: Dictionary<GameObjectPool>;

        /**
         * Performs initialization routines on this level.
         */
        initialize(): void;

        /**
         * Perform cleanup on this level and its objects.
         */
        destroy();

        /**
         * Indicates whether this level is in the asset preloading stage.
         * @param dt The delta time in milliseconds since the last update.
         * @returns True if at least one object in this level is still loading (i.e. Assets are still preloading); otherwise false.
         */
        preLoading( dt: number ): boolean;

        /**
         * Engine callback - loads a level's scene.  Override and create your level scene here.
         */
        load(): void;

        /**
         * Engine callback - unloads a level's scene.  Optinaly override to destroy resources.
         */
        unload(): void;

        /**
         * Engine callback - called one frame before the update cycle begins.
         */
        preupdate(): void;

        /**
         * Called every frame, updating this game object and all its components. Recursively updates
         * child objects as well.
         * @param dt The delta time since the last frame in milliseconds.
         */
        update( dt: number ): void;

        /**
         * Sets the level to the paused state. In the paused state, a level does not get updates.
         */
        pause(): void;

        /**
         * Sets the level to the resumed state, after being paused.
         */
        resume(): void;

        /**
         * Makes this level active. An active level is visible and getting updates.
         */
        activate();

        /**
         * Deactivates this level. A deactivated level:
         * a) is invisible.
         * b) internal game objects and components are NOT getting updates.
         * c) the level class instance and views ARE getting updates, in case you need to check game state.
         */
        deactivate();

        /**
         * Adds the given child to this level's root object. Immediately added if the level has not yet loaded; otherwise added on the next update pass.
         * @param object The object to be added.
         * @param parentObjectName The object whose name to add the new object to. Optional. Default: undefined, adds to root unless defined.
         */
        addChild( object: IGameObject, parentObjectName?: string ): void;

        /**
         * Removes the given child from this level's root object.
         * @param object The object to be removed.
         * @param unload Unloads the object upon removal.
         */
        removeChild( object: IGameObject, unload: boolean ): void;

        /**
         * Gets a game object with the given name from this level.
         * @param objectName The name of the object to search for.
         * @returns The found game object if it exists; otherwise, undefined.
         */
        getObject( objectName: string ): IGameObject;

        /**
         * Gets a reference to the given game component, by name, if it exists in the level. First match is returned.
         * @param componentName The name of game component you want to retrieve.
         * @returns The found component if it exists; otherwise, undefined.
         */
        getComponentByName<T extends IComponent>( componentName: string ): T;

        /**
         * Gets a behavior with the given name from this level.
         * @param behaviorName The name of the behavior to search for.
         * @returns The found behavior if it exists; otherwise, undefined.
         */
        getBehaviorByName( behaviorName: string ): IBehavior;
    }
}