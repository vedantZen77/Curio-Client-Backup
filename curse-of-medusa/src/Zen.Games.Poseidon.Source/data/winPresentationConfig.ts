module Game {

    /**
     * The configuration of game data container values, specific for win presentation.
     */
    export class WinPresentationConfig extends Zen.Slots.BaseWinPresentationConfig {

        /**
         * (Optional) The name of the symbol matrix.
         */
        public symbolMatrixName: string;

        /**
         * (Optional) The bet multiplier that will give the player a Big Win.
         */
        public bigWinMultiplier: number;

        /**
         * Populates this configuration from the provided JSON.
         * @param json The JSON to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.symbolMatrixName ) ) {
                this.symbolMatrixName = jsonConfiguration.symbolMatrixName;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.bigWinMultiplier ) ) {
                this.bigWinMultiplier = Number( jsonConfiguration.bigWinMultiplier );
            }
        }
    }
}