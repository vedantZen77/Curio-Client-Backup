module Zen {

    /**
     * Represents a behavior dictionary where the key is the name of the behavior
     * and the value is the template component to be cloned.
     */
    export type BehaviorDictionary = Dictionary<BehaviorDefinition>;

    /**
     * Represents configuration of a behavior.
     */
    export interface IBehaviorConfig {

        /**
         * The name of this behavior. Required.
         */
        name: string;

        /**
         * Indicates if this behavior should be active upon creation. Optional.
         */
        isActive: boolean;

        /**
         * True if this behavior should be destroyed after triggered
         */
        destroyAfterTrigger: boolean;

        /**
         * The default post type that should be used when message packages that don't
         * explicitly configure the post type are parsed.  It is each derived class's
         * responsibility to use this value when parsing its message packages.
         */
        defaultPostType: MessagePostType;

        /**
         * Config overrides based on the device type with nested fields to aid in orientation handling for mobile.
         */
        deviceOverrides: IDeviceOverrides;

        /**
         * Optional conditions that must pass to create an instance.
         */
        creationConditions: IConditionalDefinition;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        populateFromJson( jsonConfiguration: any ): void;
    }

    /**
     * Represents a behavior which gets attached to a Game Object Component.
     */
    export interface IBehavior extends IDestroyable, ISignalListener {

        /**
         * Gets the name of this behavior.
         */
        name: string;

        /**
         * Indicates whether this behavior is currently active. Inactive components do not update.
         */
        isActive: boolean;

        /**
         * The entity this behavior has been added to.
         */
        owner: IGameEntity;

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         * @param other Any special parameters needed by custom behavior subclasses.
         */
        initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void;

        /**
         * Performs operations required before the first update on this behavior.
         */
        preupdate(): void;

        /**
         * Performs update routines on this behavior.
         * @param dt The delta time in milliseconds since the last frame.
         */
        update( dt: number ): void;

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        trigger( userData: any ): void;

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        clone(): IBehavior;
    }
}