module Zen {

    /**
     * Represents the base configuration for all game entities.
     */
    export abstract class GameEntityConfig extends OrientableObjectConfig implements IGameEntityConfig {

        /**
         * The name of this entity.
         */
        public name: string;

        /**
         * Gets or sets any user-provided object reference.
         */
        public userData: any;

        /**
         * Gets or sets the active state for this entity. An inactive entity does not get updates. Default: true
         */
        public isActive: boolean = true;

        /**
         * Indicates if this entity should be visible upon creation. Optional. Default: true
         */
        public isVisible: boolean = true;

        /**
         * Config overrides based on the device type with nested fields to aid in orientation handling for mobile.
         */
        public deviceOverrides: IDeviceOverrides;

        /**
         * A collection of behavior names to be linked with this component.
         */
        public behaviors: string[] = [];

        /**
         * The default transform of this entity.
         */
        public transform: Transform = new Transform();

        /**
         * The default pivot of this entity.
         */
        public pivot: Vector3 = Vector3.zero;

        /**
         * Populates this entity configuration from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration from which this configuration will be built.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.name === undefined || jsonConfiguration.name === null || jsonConfiguration.name === "" ) {
                throw new Error( "GameEntityConfig requires name to be present: " + jsonConfiguration );
            }
            this.name = jsonConfiguration.name;

            this.userData = jsonConfiguration.userData;
            if ( jsonConfiguration.isActive !== undefined ) {
                this.isActive = jsonConfiguration.isActive;
            }

            if ( jsonConfiguration.isVisible !== undefined ) {
                this.isVisible = jsonConfiguration.isVisible;
            }

            if ( jsonConfiguration.behaviors !== undefined ) {
                this.behaviors = jsonConfiguration.behaviors;
            }

            if ( jsonConfiguration.transform !== undefined ) {
                this.transform.configureFromJSON( jsonConfiguration.transform );
            }

            if ( jsonConfiguration.pivot !== undefined ) {
                this.pivot.copyFrom( jsonConfiguration.pivot );
            }
        }
    }
}