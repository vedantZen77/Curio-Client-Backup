module Zen {

    /**
     * Configuration for secondary assets, specific for sprite assets
     */
    export class SpriteSecondaryAssetConfig extends SecondaryAssetConfig {

        /**
         * (Optional) The new scale factor of the asset.
         */
         public scale?: Zen.Vector3;

        /**
         * Populates the values of this configuration from those provided by the given JSON object.
         * @param jsonConfiguration The JSON configuration to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.scale !== undefined ) {
                this.scale = Zen.Vector3.one;
                this.scale.populateFromJson( jsonConfiguration.scale );
            }
        }
    }
}