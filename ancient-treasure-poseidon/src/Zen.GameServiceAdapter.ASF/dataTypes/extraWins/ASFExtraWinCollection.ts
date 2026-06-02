/// <reference path="ASFExtraWin.ts" />
/// <reference path="../../enums/ASFCollections.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for a triggered conditions
     */
    export class ASFExtraWinCollection implements IASFDataContainer {
        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.EXTRA_WINS;

        /**
         * The amount won in CREDITS
         */
        public winAmount: number;

        /**
         * Array of triggered conditions and effects
         */
        public extraWins?: ASFExtraWin[];

        /**
         * Parses the packet data
         * @param config the ASF configuration
         * @param packetData The packet data
         */
        public parse( config: ASFConfiguration, winType: string, bet: ASFBet, packetData: any ): void {

            if ( Utilities.exists( packetData ) ) {
                this.winAmount = 0;

                if ( Utilities.exists( packetData.AwardedExtraWin ) ) {
                    this.extraWins = [];

                    if ( packetData.AwardedExtraWin.length === undefined ) {
                        packetData.AwardedExtraWin = [packetData.AwardedExtraWin];
                    }

                    for ( let packetWin of packetData.AwardedExtraWin ) {
                        let extraWin = new ASFExtraWin();
                        extraWin.id = String( packetWin.attributes.id );
                        extraWin.winType = winType;

                        if ( packetWin.attributes.extraWinInCents !== undefined ) {
                            extraWin.winAmount = parseInt( packetWin.attributes.extraWinInCents, 10 );
                        } else if ( packetWin.attributes.extraWin !== undefined ) {
                            extraWin.winAmount = parseInt( packetWin.attributes.extraWin, 10 );

                            // "extraWinInRawCoins" is if the "extraWin" property is in coins, but not multiplied by chip (coin) size.
                            // This is true when the ASF definition of extraWins has useLineBet attribute set to false.
                            if ( config.featureInfo.extraWinInRawCoins ) {
                                extraWin.winAmount *= bet.coinSize;
                            }
                        }

                        this.extraWins.push( extraWin );

                        this.winAmount += extraWin.winAmount;
                    }
                }
            }
        }
    }
}
