module Zen.Console {

    /**
     * Configuration class for draggable spin button positions
     */
    export class DraggableSpinPosition {

        /**
         * The X position
         */
        public x: number;

        /**
         * The X position
         */
        public y: number;

        /**
         * Conditions by which this position is available
         */
        public conditions: Conditional;

        /**
         * Returns TRUE if this position is available
         */
        public get isActive(): boolean {
            return ( ( this.conditions === undefined ) || this.conditions.evaluate() );
        }

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            this.x = Number( jsonConfiguration.x );
            this.y = Number( jsonConfiguration.y );

            if ( jsonConfiguration.conditions !== undefined ) {
                this.conditions = new Conditional( jsonConfiguration.conditions );
            }
        }
    }
}