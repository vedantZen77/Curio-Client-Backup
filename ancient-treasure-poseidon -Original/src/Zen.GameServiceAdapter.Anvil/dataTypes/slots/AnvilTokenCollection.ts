/// <reference path="AnvilToken.ts" />
/// <reference path="../../enums/AnvilTokenType.ts" />

module Zen.GameServiceAdapter {

    /**
     * A collection of token managers
     */
    export class AnvilTokenCollection implements ICollectionObject {

        private _managers: Dictionary<AnvilToken>;

        private _tokenCount: number = 0;

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.TOKEN_MANAGER;

        /**
         * Parse the token manager data
         * @param config The service configuration
         * @param packetData The token manager data from the packet
         * @param tokenType The type of token
         */
        public parse( config: ASFConfiguration, packetData: any, tokenType: AnvilTokenType ): void {
            if ( packetData[tokenType] ) {
                if ( packetData[tokenType].length === undefined ) {
                    packetData[tokenType] = [packetData[tokenType]];
                }

                for ( let tokenData of packetData[tokenType] ) {
                    let manager = new AnvilToken();
                    manager.parse( tokenData, tokenType );

                    if ( this._managers === undefined ) {
                        this._managers = {};
                    }
                    this._managers[tokenType + ":" + manager.name] = manager;

                    this._tokenCount++;
                }
            }
        }

        /**
         * Retrieve a specific token manager from the collection
         * @param tokenType The type of token
         * @param name The name of the token manager
         */
        public get( tokenType: AnvilTokenType, name: string ): AnvilToken {
            if ( this._managers !== undefined ) {
                return this._managers[tokenType + ":" + name];
            }
            return undefined;
        }

        /**
         * Returns the number of tokens in the container
         */
        public get tokenCount(): number {
            return this._tokenCount;
        }
    }
}