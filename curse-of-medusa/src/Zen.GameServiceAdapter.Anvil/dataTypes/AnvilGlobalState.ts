module Zen.GameServiceAdapter {

    /**
     * Contains any data global to Anvil (equivalent to ASF's "framework state") that isn't covered in other collections
     */
    export class AnvilGlobalState extends ASFGlobalState {

        /**
         * Parses the packet data
         * @param config the ASF configuration
         * @param packetData The packet data
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            // Even if it doesn't do anything right now, this should be called
            super.parse( config, packetData ); 

            if (
                Utilities.exists( packetData.Response ) &&
                Utilities.exists( packetData.Response.Game )
            ) {
                this.frameworkState = parseInt( packetData.Response.Game.attributes.state, 10 );
            }
        }
    }
}
