module Zen.Slots {
    /**
     * The configuration of game data container values.
     */
    export class PurchaseOptionsDataConfig extends Zen.BaseConfig {

        /**
         * Lists available purchase options for the PurchaseOptionsDataProvider to manage.
         * The keys are of @type {Zen.CasinoSystemAdapter.PurchaseOptions} and the value will be an array of numeric purchase indices supported.
         */
        public availableOptionIds: Zen.Dictionary<number[]>;

        /**
         * Populates this configuration from the provided JSON.
         * @param json The JSON to populate from.
         */
         public populateFromJson( json: any ): void {
            super.populateFromJson( json );
            this.retrieveRequiredField( json, "availableOptionIds" );
         }
     }
}