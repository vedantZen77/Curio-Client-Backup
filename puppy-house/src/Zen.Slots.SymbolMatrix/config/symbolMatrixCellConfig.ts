module Zen.Slots {
    /**
     * The configuration parser for SymbolMatrixCell objects.
     */
    export class SymbolMatrixCellConfig {

        /**
         * The local position of this cell.
         */
        public position: Zen.Vector3 = Zen.Vector3.zero;

        /**
         * The size of this cell.
         */
        public size: Zen.Vector3 = Zen.Vector3.zero;

        /**
         * The boundary of this rectangle. Default: A new rectangle.
         */
        public boundary: Zen.Rectangle = new Zen.Rectangle();

        /**
         * Populates the properties of this configuration from the provided JSON.
         * @param jsonConfiguration The JSON to populate this configuration from.
         */
        public populateFromJson( jsonConfiguration: any ): SymbolMatrixCellConfig {

            // Position
            if ( Utilities.exists( jsonConfiguration.position ) ) {
                this.position = Zen.Vector3.fromJson( jsonConfiguration.position );
            }

            // Size
            if ( Utilities.exists( jsonConfiguration.size ) ) {
                this.size = Zen.Vector3.fromJson( jsonConfiguration.size );
            }

            // Boundary
            if ( Utilities.exists( jsonConfiguration.boundary ) ) {
                this.boundary.configureFromJson( jsonConfiguration.boundary );
            }

            return this;
        }

        /**
         * Returns a clone of this config object.
         */
        public clone(): SymbolMatrixCellConfig {
            const config = new SymbolMatrixCellConfig();
            config.position = this.position.clone();
            config.size = this.size.clone();
            return config;
        }

    }
}