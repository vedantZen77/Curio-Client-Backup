
module Zen {

    /**
     * Represents a basic game entity, which provides common properties and behaviours for all objects to be represented in the world.
     */
    export interface IGameEntity extends ISignalListener, IIdentifiable, INameable, IDestroyable {

        /**
         * Gets or sets any user-provided object reference.
         */
        userData: any;

        /**
         * Indicates whether this entity is currently active. Inactive components do not update.
         */
        isActive: boolean;

        /**
         * Indicates if this entity is visible.
         */
        isVisible: boolean;

        /**
         * Indicates whether this entity has been loaded.
         */
        readonly isLoaded: boolean;

        /**
         * The level that contains this entity.
         */
        level: ILevel;

        /**
         * Behaviors linked to this entity.
         */
        behaviors: IBehavior[];

        /**
         * Performs initialization and linking routines on this entity.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void;

        /**
         * Performs load operations on this entity.
         */
        load(): void;

        /**
         * Performs unload operations on this component.
         */
        unload(): void;

        /**
         * Performs operations required before the first update on this component.
         */
        preupdate(): void;

        /**
         * Performs update routines on this component.
         * @param dt The delta time in milliseconds since the last frame.
         */
        update( dt: number ): void;

        /**
         * Adds a behavior to this entity. Behaviors should typically be added in the level load() method.
         * @param object The behavior to add to this entity.
         */
        addBehavior( behavior: IBehavior ): void;

        /**
         * Removes the given behavior from this entity.
         * @param behavior The behavior instance to remove from entity.
         */
        removeBehavior( behavior: IBehavior ): void;

        /**
         * Removes all behaviors from this entity.
         */
        removeAllBehaviors(): void;

        /**
         * Gets a behavior with the given name from this entity.
         * @param behaviorName The name of the behavior to search for.
         * @returns The found behavior if it exists; otherwise, undefined.
         */
        getBehavior( behaviorName: string ): IBehavior;

        /**
         * Gets the first behavior of the given type attached to this entity.
         * @param type The type of the behavior to find. Must be a class extending BaseBehavior.
         * @returns The first behavior of type T found on this entity, or undefined if none are found.
         */
        // tslint:disable-next-line:completed-docs
        getBehaviorOfType<T extends BaseBehavior>( type: { prototype: T } ): T;

        /**
         * Gets all behaviors of the given type attached to this entity.
         * @param type The type of the behaviors to find. Must be a class extending BaseBehavior.
         * @returns The behaviors of type T found on this entity, or undefined if none are found.
         */
        // tslint:disable-next-line:completed-docs
        getBehaviorsOfType<T extends BaseBehavior>( type: { prototype: T } ): T[];

        /**
         * Triggers a behavior with the given name.
         * @param behaviorName The name of the behavior to be triggered.
         * @param userData Custom user data to provide to the trigger.
         */
        triggerBehaviorNamed( behaviorName: string, userData: any ): void;

        /**
         * Handle device overrides. This should only be called from the root game entity as
         * it recursivly iterates over children to insure proper order 
         * @param deviceOverride The device overrides for mobile.
         */
        handleDeviceOverride( deviceOverride: any ): void;

        /**
         * Register the listener function that will be called on emit
         * @param signalType The signal type to register to
         * @param parent The parent listener to register
         * @param func  The function callback that will be called on signals emit
         */
        registerListener( signalType: SignalType, parent: ISignalListener, func: Function ): void;

        /**
         * Unregister the listener function
         * @param signalType The signal type to unregister from
         * @param parent The parent listener to unregister
         */
        unregisterListener( signalType: SignalType, parent: ISignalListener ): void;

        /**
         * Makes a clone of this entity and its behaviors. The developer must override the copy
         * method to perform the copying. NOTE: Any components will be uninitialized and should have
         * initialize() called on them.
         */
        clone(): IGameEntity;
    }
}