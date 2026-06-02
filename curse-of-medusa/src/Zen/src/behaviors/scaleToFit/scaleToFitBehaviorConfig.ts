module Zen {

    /**
     * Represents the configuration for an instance of the ScaleToFitBehavior class. This behavior can 
     * will scale a component or object that it is attached to to fit within the bounds of a supplied width and height.
     */
    export class ScaleToFitBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * the defining bounding box that the object this behavior is attached should be set to scale to fit within 
         * if it is too large.
         * If bounds.size.width is undefined or 0 it will not be considered as a bounding limit.
         * If bounds.size.height is undefined or 0 it will not be considered as a bounding limit.
         * Default: the bounds object is initialized with all zeroes.
         */
        public bounds: IDisplayBounds = {
            position: Zen.Vector2.zero,
            size: Zen.Vector2.zero,
        };

        /**
         * If set to true, ignore any alignment for this behavior and perform scale only.
         * Any alignment in the config will still be included in the config it will just be ignored
         * by the behavior (this way you can turn this on and off without having to retype alignment data).
         * Default: false
         */
        public scaleOnly: boolean = false;

        /**
         * The vertical and horizontal alignment that should be followed when positioning an item within the bounds.
         * Default: "center", "middle"
         */
        public align: IDisplayAlignment = {
            horizontal: Zen.HorizontalAlignment.CENTER,
            vertical: Zen.VerticalAlignment.MIDDLE,
        };

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.bounds ) ) {
                if ( Utilities.exists( jsonConfiguration.bounds.position ) ) {
                    this.bounds = jsonConfiguration.bounds;
                } else {
                    this.bounds.position = Zen.Vector2.zero;
                }
                if ( Utilities.exists( jsonConfiguration.bounds.size ) ) {
                    this.bounds = jsonConfiguration.bounds;
                } else {
                    this.bounds.size = Zen.Vector2.zero;
                }
            } else {
                throw new Error( "ScaleToFitBehaviorConfig: You must provide a configuration option for 'bounds' " +
                    "that can contain the members 'position' and 'size'." );
            }

            if ( Utilities.exists( jsonConfiguration.scaleOnly ) ) {
                this.scaleOnly = jsonConfiguration.scaleOnly;
            }

            if ( Utilities.exists( jsonConfiguration.align ) ) {
                if ( jsonConfiguration.align.horizontal ) {
                    this.align.horizontal = String( jsonConfiguration.align.horizontal ).toLowerCase() as Zen.HorizontalAlignment;
                }

                if ( jsonConfiguration.align.vertical ) {
                    this.align.vertical = String( jsonConfiguration.align.vertical ).toLowerCase() as Zen.VerticalAlignment;
                }
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( ScaleToFitBehaviorConfig, ScaleToFitBehavior, "scaleToFit" ) );
}