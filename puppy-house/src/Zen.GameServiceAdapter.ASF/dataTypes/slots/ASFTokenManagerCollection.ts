/// <reference path="../../enums/ASFCollections.ts" />
/// <reference path="ASFTokenManager.ts" />

module Zen.GameServiceAdapter {

    /**
     * A collection of token managers
     */
    export class ASFTokenManagerCollection implements ICollectionObject {

        private _managers: Dictionary<ASFTokenManager>;

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.TOKEN_MANAGER;

        /**
         * Parse the token manager data
         * @param packetData The token manager data from the packet
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            if ( packetData.TokenManager ) {
                if ( packetData.TokenManager.length === undefined ) {
                    packetData.TokenManager = [packetData.TokenManager];
                }

                this._managers = {};
                for ( let tokenData of packetData.TokenManager ) {
                    let manager = new ASFTokenManager();
                    manager.parse( tokenData );
                    this._managers[manager.name] = manager;
                }
            }
        }

        /**
         * Retrieve a specific token manager from the collection
         * @param name The name of the token manager
         */
        public get( name: string ): ASFTokenManager {
            return this._managers[name];
        }
    }
}