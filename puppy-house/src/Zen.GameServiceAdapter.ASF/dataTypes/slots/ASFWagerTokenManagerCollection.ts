/// <reference path="../../enums/ASFCollections.ts" />
/// <reference path="ASFWagerTokenManager.ts" />

module Zen.GameServiceAdapter {

    /**
     * A collection of wager token managers
     */
    export class ASFWagerTokenManagerCollection implements ICollectionObject {

        private _managers: NumericDictionary<ASFWagerTokenManager>;

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.WAGER_TOKEN_MANAGER;

        /**
         * Parse the token manager data
         * @param packetData The token manager data from the packet
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            if ( packetData.Wager ) {
                if ( packetData.Wager.length === undefined ) {
                    packetData.Wager = [packetData.Wager];
                }

                this._managers = {};
                for ( let tokenData of packetData.Wager ) {
                    let manager = new ASFWagerTokenManager();
                    manager.parse( tokenData );
                    this._managers[manager.betSize] = manager;
                }
            }
        }

        /**
         * Retrieve a specific token manager from the collection
         * @param name The name of the token manager
         */
        public get( betSize: number ): ASFWagerTokenManager {
            return this._managers[ Number( betSize )];
        }
    }
}