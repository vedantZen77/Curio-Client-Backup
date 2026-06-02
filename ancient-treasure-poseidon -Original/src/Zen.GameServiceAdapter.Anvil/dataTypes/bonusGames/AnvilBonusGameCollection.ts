/// <reference path="AnvilBonusGame.ts" />

module Zen.GameServiceAdapter {

    /**
     * Collection of bonus game data parsed from an Anvil packet
     */
    export class AnvilBonusGameCollection implements IASFDataContainer {

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.BONUS_GAMES;

        /**
         * Collection of bonus games
         */
        public bonusGames: Dictionary<AnvilBonusGame>;

        /**
         * Parse the packet data
         * @param config The ASF configuration
         * @param packetData The raw packet data
         * @param isRefreshPacket TRUE if the packet received is a "refresh" packet
         */
        public parse( config: AnvilConfiguration, packetData: any[], isRefreshPacket: boolean, slotResult: AnvilSlotResult ): void {

            this.bonusGames = {};
            for ( const bonusStage of packetData ) {
                const bonusId = bonusStage.attributes?.name;
                const bonusGame = new AnvilBonusGame();
                bonusGame.parse( config, bonusId, bonusStage, slotResult );
                this.bonusGames[bonusId] = bonusGame;
            }
        }

        /**
         * Get the bonus game that is currently active
         */
        public get activeGame(): AnvilBonusGame {
            if ( this.bonusGames !== undefined ) {
                for ( let id of Object.keys( this.bonusGames ) ) {
                    let bonusGame = this.bonusGames[id];
                    if ( bonusGame.state !== Zen.Slots.BonusState.UNUSED ) {
                        return bonusGame;
                    }
                }
            }
            return undefined;
        }

        /**
         * Get an array of all known bonus games
         */
        public get bonusGameList(): AnvilBonusGame[] {
            if ( this.bonusGames !== undefined ) {
                let list: AnvilBonusGame[] = [];
                for ( let id of Object.keys( this.bonusGames ) ) {
                    list.push( this.bonusGames[id] );
                }
                return list;
            }
            return undefined;
        }
    }
}