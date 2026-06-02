/// <reference path="../../enums/ASFCollections.ts" />
/// <reference path="ASFBonusGame.ts" />

module Zen.GameServiceAdapter {

    /**
     * Collection of bonus game data parsed from an ASF packet
     */
    export class ASFBonusGameCollection implements IASFDataContainer {

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.BONUS_GAMES;

        /**
         * The user's UserID
         */
        public lastGamePlayed: string;

        /**
         * Collection of bonus games
         */
        public bonusGames: Dictionary<Zen.Slots.IBonusGame>;

        /**
         * Parse the packet data
         * @param config The ASF configuration
         * @param packetData The raw packet data
         * @param isRefreshPacket TRUE if the packet received is a "refresh" packet
         */
        public parse( config: ASFConfiguration, packetData: any, isRefreshPacket: boolean ): void {

            if ( Utilities.exists( packetData.attributes.lastBonusPlayed ) ) {
                this.lastGamePlayed = String( packetData.attributes.lastBonusPlayed );
            }

            if ( Utilities.exists( packetData.Bonus ) ) {
                if ( packetData.Bonus.length === undefined ) {
                    packetData.Bonus = [packetData.Bonus];
                }

                this.bonusGames = {};
                for ( let bonusItem of packetData.Bonus ) {
                    let bonusGame = new ASFBonusGame();
                    bonusGame.parse( config, bonusItem );
                    this.bonusGames[bonusGame.id] = bonusGame;
                }
            }
        }

        /**
         * Get the bonus game that is currently active
         */
        public get activeGame(): Zen.Slots.IBonusGame {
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
        public get bonusGameList(): Zen.Slots.IBonusGame[] {
            if ( this.bonusGames !== undefined ) {
                let list: Zen.Slots.IBonusGame[] = [];
                for ( let id of Object.keys( this.bonusGames ) ) {
                    list.push( this.bonusGames[id] );
                }
                return list;
            }
            return undefined;
        }
    }
}