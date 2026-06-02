module Zen.Slots {

    /**
     * Configuration for a SymbolMatrixModel.
     */
    export class SymbolMatrixModelConfig<T = any> {

        /**
         * Model type.
         */
        public type: string;

        /**
         * Model name.
         */
        public name: string;

        /**
         * The name of the data provider to use for this model.
         */
        public dataProvider: string;

        /**
         * The direction this model works in.
         */
        public direction: Zen.Direction = Zen.Direction.vertical;

        /**
         * Padding used for this model.
         */
        public padding: Zen.Vector3 = Zen.Vector3.zero;

        /**
         * Extra config which may be specific to certain types of models.
         */
        public config: T;

        /**
         * Populates this configuration object from the input JSON.
         * @param jsonConfiguration
         */
        public populateFromJson( jsonConfiguration: any ): void {

            // Type
            if ( Utilities.exists( jsonConfiguration.type ) ) {
                this.type = jsonConfiguration.type;
            } else {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "type" );
            }

            // Name -- if not defined, will use type
            if ( Utilities.exists( jsonConfiguration.name ) ) {
                this.name = jsonConfiguration.name;
            } else {
                this.name = this.type;
            }

            // Data provider
            if ( Utilities.exists( jsonConfiguration.dataProvider ) ) {
                this.dataProvider = String( jsonConfiguration.dataProvider );
            }

            // Direction
            if ( Utilities.exists( jsonConfiguration.direction ) ) {
                this.direction = jsonConfiguration.direction as Zen.Direction;
            }

            // Padding
            if ( Utilities.exists( jsonConfiguration.padding ) ) {
                this.padding = Zen.Vector3.fromJson( jsonConfiguration.padding );
            }

            this.config = jsonConfiguration.config;
        }
    }
}