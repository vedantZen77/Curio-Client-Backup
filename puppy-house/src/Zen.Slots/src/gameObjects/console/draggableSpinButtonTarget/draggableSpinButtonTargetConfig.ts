module Zen.Console {

    /**
     * Represents the configuration for an instance of the Spin Button target game object class.
     */
    export class DraggableSpinButtonTargetConfig extends UIButtonConfig {

        /**
         * Index that represents this spin button target index
         */
        public index: number;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.index ) ) {
                this.index = jsonConfiguration.index;
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory(
        new Zen.GameObjectFactory( DraggableSpinButtonTargetConfig, DraggableSpinButtonTarget, "draggableSpinButtonTarget" ) );
}