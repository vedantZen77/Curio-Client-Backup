module Zen.GameServiceAdapter {

    /**
     * Collection of feature-specific configuration options for the ASF adapter
     */
    export class ASFFeatureConfiguration {

        /**
         * TRUE if this is a cascading reel game
         */
        public readonly cascadingReels: boolean = false;

        /**
         * TRUE if there is a bonus game section in the packet
         */
        public readonly hasBonusGame: boolean = false;

        /**
         * TRUE if the game supports a side bet
         */
        public readonly hasSideBet: boolean = false;

        /**
         * TRUE if the game supports purchase options
         */
        public readonly hasPurchaseOptions: boolean = false;

        /**
         * TRUE if the game has progressive jackpots
         */
        public readonly hasProgressive: boolean = false;

        /**
         * The Hyperspin ReelBet mode
         * @type {ASFReelBetMode}
         */
        public readonly reelBetMode?: ASFReelBetMode;

        /**
         * TRUE if the "extraWin" property is in coins, but not multiplied by chip (coin) size.
         * This is true when the ASF definition of extraWins has useLineBet attribute set to false.
         * One example of this is the Scatters in Diamond Inferno.
         * @type {boolean}
         */
        public readonly extraWinInRawCoins: boolean = false;

        /**
         * Populate this container with a configuration provided as a JSON object
         * @param json The JSON configuration
         */
        public constructor( json: any ) {
            if ( Utilities.exists( json ) ) {
                if ( Utilities.exists( json.cascadingReels ) ) {
                    this.cascadingReels = Boolean( json.cascadingReels );
                }

                if ( Utilities.exists( json.hasBonusGame ) ) {
                    this.hasBonusGame = Boolean( json.hasBonusGame );
                }

                if ( Utilities.exists( json.hasSideBet ) ) {
                    this.hasSideBet = Boolean( json.hasSideBet );
                }

                if ( Utilities.exists( json.hasPurchaseOptions ) ) {
                    this.hasPurchaseOptions = Boolean( json.hasPurchaseOptions );
                }

                if ( Utilities.exists( json.hasProgressive ) ) {
                    this.hasProgressive = Boolean( json.hasProgressive );
                }

                if ( Utilities.exists( json.reelBetMode ) ) {
                    this.reelBetMode = ( String( json.reelBetMode ) as ASFReelBetMode );
                }

                if ( Utilities.exists( json.extraWinInRawCoins ) ) {
                    this.extraWinInRawCoins = Boolean( json.extraWinInRawCoins );
                }
            }
        }
    }
}
