module Zen.GameServiceAdapter {

    /**
     * Game Service adapter for Anvil
     */
    export class AnvilClient extends ASFBaseClient<AnvilConfiguration> {

        /**
         * AnvilClient Constructor.
         */
        public constructor() {
            super( "Anvil", "Anvil" );
        }

        /**
         * Configure the adapter using the provided JSON configuration
         * @param json The JSON configuration
         */
        public configureFromJSON( json: any ): void {
            // console.log("AnvilClient.configureFromJSON configuration before - ", this.configuration);
            this.configuration = new AnvilConfiguration();
            super.configureFromJSON( json );
            // console.log(
            //   "AnvilClient.configureFromJSON configuration after - ",
            //   this.configuration
            // );
        }       

        /**
         * Activates this service provider.
         * This fully overrides ASF's implementation
         */
        public activate(): void {

            if ( !this.configuration ) {
                throw new Error( "AnvilClient.activate: Configuration not provided" );
            }

            // Anvil currently only supports ReelBet "Locking" mode
            if ( this.configuration.featureInfo.reelBetMode !== undefined ) {
                const mode = String( this.configuration.featureInfo.reelBetMode );
                if ( mode !== ASFReelBetMode.LOCKING ) {
                    throw new Error( "AnvilClient.activate : ReelBet mode '" + mode + "' is not supported " );
                }
            }

            DataManager.registerContainer( new AnvilTranslator( this.name, this.configuration ) );
            ServerManager.registerHandler( new AnvilSlotHandler( this.configuration ) );

            zenDiagnostics.debug( "AnvilClient is ready." );
            this.isReady = true;
        }
    }

    Zen.ServerManager.registerService( new AnvilClient() );
}