module Zen.GameServiceAdapter {

    /**
     * Container for a single progressive jackpot information
     */
    export class ASFProgressiveJackpot implements Zen.Slots.IProgressiveJackpot {

        /**
         * The jackpot's unique ID. This should never change.
         */
        public uniqueId: string;

        /**
         * The jackpot's award ID. This changes every time the jackpot is awarded.
         */
        public jackpotNumber: string;

        /**
         * The chip size on which the jackpot is based
         */
        public chipSize: number;

        /**
         * The current amount of the jackpot
         */
        public amount: number;

        /**
         * The starting amount of the jackpot
         */
        public startAmount: number;

        /**
         * TRUE if the user can play the jackpot
         */
        public userCanPlay: boolean;

        /**
         * The jackpot's currency ID. Not entirely sure what this is for.
         */
        public currencyId: string;

        /**
         * TRUE if this jackpot has been awarded to any user since the last update
         */
        public hasBeenAwarded: boolean = false;

        /**
         * TRUE if this jackpot has been awarded to a different user since the last packet request
         */
        public wasAwardedExternally: boolean = false;

        /**
         * TRUE on the response when this jackpot was awarded.  Used to defer setting hasBeenAwarded by one response when
         * the jackpot was won by only the current user.
         */
        public pendingAward: boolean = false;

        /**
         * Parses the packet data
         * @param config the ASF configuration
         * @param packetData The packet data
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            this.uniqueId = String( packetData.attributes.gamePayId );

            this.jackpotNumber = String( packetData.attributes.jackpotNumber );

            if ( Utilities.exists( packetData.View ) ) {
                let viewData = packetData.View.attributes;

                if ( Utilities.exists( viewData.chipSize ) ) {
                    this.chipSize = Number( viewData.chipSize );
                }

                if ( Utilities.exists( viewData.jackpotAmount ) ) {
                    this.amount = Number( viewData.jackpotAmount );
                }
                if ( Utilities.exists( viewData.jackpotStartAmount ) ) {
                    this.startAmount = Number( viewData.jackpotStartAmount );
                }

                if ( Utilities.exists( viewData.userCanPlay ) ) {
                    this.userCanPlay = Boolean( viewData.userCanPlay );
                }

                if ( Utilities.exists( viewData.currencyId ) ) {
                    this.currencyId = String( viewData.currencyId );
                }
            }
        }
    }
}