module Zen {

    /**
     * Configuration for secondary assets. 
     * Shared by SpineComponent, SpriteComponent and possibly others.
     */
    export class SecondaryAssetConfig extends BaseConfig {

        /**
         * The asset ID of the secondary asset
         */
        public assetName: string;

        /**
         * Whether the asset should auto-update to secondary as soon as the asset is loaded
         */
        public autoUpdate: boolean;

        /**
         * The message codes to listen for to switch to secondary asset.
         */
        public messages: string[];

        /**
         * (Optional) Message packages when switch actually takes place
         */
        public switchMessages?: MessagePackage[];

        /**
         * (Optional) Conditions for whether the asset may swap now.
         */
        public switchConditions?: Zen.Conditional;

        /**
         * Populates the values of this configuration from those provided by the given JSON object.
         * @param jsonConfiguration The JSON configuration to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.assetName ) ) {
                this.assetName = String( jsonConfiguration.assetName );
            } else {
                throw new Error( "SecondaryAssetConfig: 'assetName' is required" );
            }

            if ( Utilities.exists( jsonConfiguration.autoUpdate ) ) {
                this.autoUpdate = Boolean( jsonConfiguration.autoUpdate );
            } else {
                this.autoUpdate = false;
            }

            // TODO: This is currently designed to be backward compatible with single message definitions
            //       Should eventually be deprecated in favor of always defining an array.
            if ( Utilities.exists( jsonConfiguration.message ) ) {
                if ( Array.isArray( jsonConfiguration.message ) ) {
                    this.messages = jsonConfiguration.message.slice();
                } else {
                    this.messages = [String( jsonConfiguration.message )];
                }
            } else if ( Array.isArray( jsonConfiguration.messages ) ) {
                this.messages = jsonConfiguration.messages.slice();
            } else if ( this.autoUpdate ) {
                this.messages = [Zen.AssetManager.Messages.AssetLoaded + ":" + this.assetName];
            } else {
                throw new Error( "SecondaryAssetConfig: 'autoUpdate' is FALSE and no message provided" );
            }

            if ( Utilities.exists( jsonConfiguration.switchMessages ) ) {
                this.switchMessages = MessagePackage.fromJsonArray( jsonConfiguration.switchMessages, MessagePostType.POST );
            }

            this.switchConditions = new Zen.Conditional( Zen.Utilities.valueOrDefault( jsonConfiguration.switchConditions, {} ) );
        }
    }
}