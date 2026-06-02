module Zen {

    /**
     * Represents the configuration for a game entity.
     */
    export interface IGameEntityConfig {

        /**
         * The name of this game object.
         */
        name: string;

        /**
         * Gets or sets any user-provided object reference.
         */
        userData: any;

        /**
         * Gets or sets the active state for this game object. An inactive game object does not get updates.
         */
        isActive: boolean;

        /**
         * Indicates if this entity is visible.
         */
        isVisible: boolean;

        /**
         * Config overrides based on the device type with nested fields to aid in orientation handling for mobile.
         */
        deviceOverrides: IDeviceOverrides;

        /**
         * A collection of behavior names to be linked with this component.
         */
        behaviors: string[];

        /**
         * The default transform of this entity.
         */
        transform: Transform;

        /**
         * The pivot of this entity.
         */
        pivot: Vector3;

        /**
         * Populates this entity configuration from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration from which this configuration will be built.
         */
        populateFromJson( jsonConfiguration: any ): void;
    }
}