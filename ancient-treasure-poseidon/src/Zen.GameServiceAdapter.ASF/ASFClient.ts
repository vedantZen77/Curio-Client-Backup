/// <reference path="ASFBaseClient.ts" />

module Zen.GameServiceAdapter {

    /**
     * The base, non-templated definition of the Game Service Adapter for ASF
     */
    export class ASFClient extends ASFBaseClient<ASFConfiguration> {
        /**
         * Configure the adapter using the provided JSON configuration
         * @param json The JSON configuration
         */
        public configureFromJSON( json: any ): void {
           this.configuration = new ASFConfiguration();
           super.configureFromJSON( json );
       }       
   }

   Zen.ServerManager.registerService( new ASFClient( "ASF", "ASF" ) );
}