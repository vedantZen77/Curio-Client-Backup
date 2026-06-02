module Zen {

    /**
     * Configuration for secondary assets, specific for spine assets
     */
    export class SpineSecondaryAssetConfig extends SecondaryAssetConfig {

        private _optionalFields: string[] = ["autoPlayOnLoad", "animationId", "skin", "additionalFramesBeforeSecondarySwap"];

        /**
         * (Optional) TRUE if current animation should start on asset switch
         */
        public autoPlayOnLoad: boolean;

        /**
         * (Optional) The animationId (or sequence) to play when the asset swap occurs
         */
        public animationId: string;

        /**
         * (Optional) The skin to switch to when the asset swap occurs.
         */
        public skin: string;

        /**
         * (Optional) Number of frames required to elapse between triggering the secondary asset swap
         * and performing the asset swap.  This was introduced due to secondary asset swap corruption
         * issues seen on certain mobile devices.  It is an opt-in option.
         */
        public additionalFramesBeforeSecondarySwap: number = 0;

        /**
         * Populates the values of this configuration from those provided by the given JSON object.
         * @param jsonConfiguration The JSON configuration to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );
        }
    }
}