module Zen {

    /**
     * Represents the configuration for an instance of the UIDraggableControl game object class.
     */
    export class UIDraggableControlConfig extends UIControlConfig {

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( UIDraggableControlConfig, UIDraggableControl, "uiDraggableControl" ) );
}