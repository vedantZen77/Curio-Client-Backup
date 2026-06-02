module Zen.Console {

    /**
     * Represents the configuration for an instance of the DraggableSpinButton game object class.
     */
    export class DraggableSpinButtonConfig extends UIDraggableControlConfig {

        /**
         * Array of target positions normalized
         */
        public targetPositions: DraggableSpinPosition[] = [];

        /**
         * Name of the target index data key to save and retrieve target index
         */
        public targetIndexDataKey: string;

        /**
         * Minimum distance for valid target
         */
        public distanceThreshold: number;

        /**
         * True if control should start dragging when becoming visible
         * NOTE: Only set to true when the draggable spin button will be shown above 
         * the real spin button that initiated the onDown event. 
         */
        public forceDragOnVisible: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.targetPositions ) ) {
                for ( let json of jsonConfiguration.targetPositions ) {
                    let position = new DraggableSpinPosition();
                    position.populateFromJson( json );
                    this.targetPositions.push( position );
                }
            }

            if ( Utilities.exists( jsonConfiguration.targetIndexDataKey ) ) {
                this.targetIndexDataKey = jsonConfiguration.targetIndexDataKey;
            }

            if ( Utilities.exists( jsonConfiguration.distanceThreshold ) ) {
                this.distanceThreshold = jsonConfiguration.distanceThreshold;
            }

            if ( Utilities.exists( jsonConfiguration.forceDragOnVisible ) ) {
                this.forceDragOnVisible = jsonConfiguration.forceDragOnVisible;
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( DraggableSpinButtonConfig, DraggableSpinButton, "draggableSpinButton" ) );
}