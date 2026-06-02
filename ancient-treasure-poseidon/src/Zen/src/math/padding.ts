module Zen {

    /**
     * Represents a padding amount to be used for layout purposes.
     */
    export class Padding {

        /**
         * The left padding amount.
         */
        public left: number = 0;

        /**
         * The right padding amount.
         */
        public right: number = 0;

        /**
         * The top padding amount.
         */
        public top: number = 0;

        /**
         * The bottom padding amount.
         */
        public bottom: number = 0;

        /**
         * Populates this padding object from the provided JSON.
         * @param jsonConfiguration The JSON to configure from.
         */
        public populateFromJson( jsonConfiguration: any ) {
            if ( Utilities.exists( jsonConfiguration.left ) ) {
                this.left = Number( jsonConfiguration.left );
            }

            if ( Utilities.exists( jsonConfiguration.right ) ) {
                this.right = Number( jsonConfiguration.right );
            }

            if ( Utilities.exists( jsonConfiguration.top ) ) {
                this.top = Number( jsonConfiguration.top );
            }

            if ( Utilities.exists( jsonConfiguration.bottom ) ) {
                this.bottom = Number( jsonConfiguration.bottom );
            }
        }
    }
}