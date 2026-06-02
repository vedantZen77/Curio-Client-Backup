
module Zen {

    /**
     * Game object interface which all game objects must implement. Game objects exist in the world and are typically added to levels. 
     * They can be parented to other objects or contain children of their own. Furthermore, they may have components added
     * to them which may be rendered, such as sprites, movie clips, etc.
     */
    export interface IGameObject extends IGameEntity {

        /**
         * Gets or sets the enabled state for this game object. A disabled UI game object does not publish
         * user interactivity events such as mouse clicks.
         */
        isEnabled: boolean;

        /**
         * The alpha transparency of this game object.
         */
        alpha: number;

        /**
         * Gets the children this parent game object contains. Do NOT edit this collection array directly.
         */
        readonly children: IGameObject[];

        /**
         * Gets list of components associated with this game object.
         * Read only, do NOT edit this collection array directly.
         */
        readonly components: IComponent[];

        /**
         * Gets the transform. use it to get/set position, scale, and orientation properties.
         */
        transform: Transform;

        /**
         * Gets the container object from this game object.
         */
        readonly container: IContainerObject;

        /**
         * A ref to the clipping area component.
         */
        clippingAreaComponent: IClippingObjectComponent;

        /**
         * Gets the parent this game object was added to.
         */
        getParent(): IGameObject;

        /**
         * Sets the parent this game object should be a child of.
         * @param parent The game object this game object should be a child of
         */
        setParent( parent: IGameObject ): void;

        /**
         * Dumps some useful diagnostics info to the console.
         */
        debugDumpInfo(): void;

        /**
         * Adds a game object as a child to this game object. Game objects and components should typically be added in the level load() method.
         * @param object The game object to add to this game object.
         */
        addChild( object: IGameObject ): void;

        /**
         * Removes the given game object from this game object.
         * @param object The game object instance to remove from this object.
         * @param unload Indicates if the game object and its components are to be unloaded upon removal. Default: false
         */
        removeChild( object: IGameObject, unload?: boolean ): boolean;

        /**
         * Removes all child game objects from this game object. 
         * @param unload Indicates if all game objects and their components are to be unloaded upon removal. Default: false
         */
        removeAllChildren( unload: boolean ): void;

        /**
         * Changes the position of an existing child in the display object container.
         * @param object    The child DisplayObject instance for which you want to change the index number.
         * @param index     The resulting index number for the child display object.
         */
        setChildIndex( object: IGameObject, index: number ): void;

        /**
         * Gets a game object with the given name from this level.
         * @param objectName The name of the object to search for.
         * @returns The found game object if it exists; otherwise, undefined.
         */
        getObject( objectName: string ): IGameObject;

        /**
         * Adds a game component to this object. Components are typically added in the level load() method.
         * @param component The game component to add.
         */
        addComponent( component: IComponent ): void;

        /**
         * Removes the specified game component from this game object.
         * @param component The component to be removed.
         * @param unload Indicates whether the component is to be unloaded upon removal.
         */
        removeComponent( component: IComponent, unload?: boolean ): void;

        /**
         * Removes all components from this game object, optionally unloading them in the process.
         * @param unload Indicates whether to unload components while removing them. Default: false.
         */
        removeAllComponents( unload?: boolean ): void;

        /**
         * Gets the first component of the given type attached to this game object.
         * @param type The type of the component to find. Must be a class extending BaseComponent.
         * @returns The first component of type T found on this game object, or undefined if none are found.
         */
        // tslint:disable-next-line:completed-docs
        getComponentOfType<T extends BaseComponent>( type: { prototype: T } ): T;

        /**
         * Gets all components of the given type attached to this game object.
         * @param type The type of the components to find. Must be a class extending BaseComponent.
         * @returns The components of type T found on this game object, or undefined if none are found.
         */
        // tslint:disable-next-line:completed-docs
        getComponentsOfType<T extends BaseComponent>( type: { prototype: T } ): T[];

        /**
         * Gets a behavior with the given name from this entity.
         * @param behaviorName The name of the behavior to search for.
         * @param recursive Whether children should also be searched for the behavior.
         * @returns The found behavior if it exists; otherwise, undefined.
         */
        getBehavior( behaviorName: string, recursive?: boolean ): IBehavior;

        /**
         * Gets a reference to the given game component, by name.  First match is returned.
         * @param name The name of game component you want to retrieve.
         * @param recursive Whether children should also be searched for the behavior.
         */
        getComponentByName<T extends IComponent>( name: string, recursive?: boolean ): T;

        /**
         * Gets the world transform, which is only available after the first render cycle.
         * This means that the actual world transform values can be queried after the first
         * game object update, but not before that (during .load(), .preupdate()).
         * Additionaly, it is important to note that the scale returned within the world
         * transform will reflect any scaling applied to the parent game objects AND the
         * scaling applied to the scene root as a result of screen resizing.
         */
        getWorldTransform(): Zen.Transform;

        /**
         * Gets the browser transform, which is only available after the first render cycle.
         * This means that the actual world transform values can be queried after the first
         * game object update, but not before that (during .load(), .preupdate()).
         * This adds the render's HTMLCanvas position to the worlds transform
         */
        getBrowserTransform(): Zen.Transform;
    }
}