module Zen.GameServiceAdapter {

    /**
     * Collection of side bet settings parsed from an ASF packet
     */
    export class ASFSideBetSettings implements IASFDataContainer {

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.SIDE_BET_SETTINGS;

        /**
         * The currently active side bet constant that the player used when electing to place a side bet
         */
        public currentConstant: number = 0;

        /**
         * Set of possible side bet constants that the player can use when electing to place a side bet
         */
        public constantList: number[];

        /**
         * Indicates that the rules of the service dictate that the player can place a side bet only if he has wagered the maximum number of paylines
         */
        public enforceMaxPaylines: boolean;

        /**
         * Indicates that the cost of the side bet wager will be linked to the number of coins per payline
         */
        public tieToCoinsPerPayline: boolean;

        /**
         * Indicates that the cost of the side bet wager will be linked to the number paylines
         */
        public tieToNumPaylines: boolean;

        /**
         * Indicates that the cost of the side bet wager will be linked to the chip size
         */
        public tieToChipSize: boolean;

        /**
         * The maximum side bet. This appears to be optional.
         */
        public maxSideBet: number;

        /**
         * Parses the bet settings.
         * @param config        The ASF configuration.
         * @param packetData    The raw packet data.
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            // Doing this because the field in the ASF packet is actually spelled wrong
            if ( Utilities.exists( packetData.attributes.avaliableConstants ) ) {
                // ...spelled wrong
                this.constantList = StringUtilities.numberArray( packetData.attributes.avaliableConstants );
            } else if ( Utilities.exists( packetData.attributes.availableConstants ) ) {
                // ...spelled right, just in case they ever change it
                this.constantList = StringUtilities.numberArray( packetData.attributes.availableConstants );
            } else {
                throw new Error( "ASFSideBetSettings: 'avaliableConstants' not provided" );
            }
            this.constantList.sort( ( a, b ) => a - b );

            if ( Utilities.exists( packetData.attributes.sideBetConstant ) ) {
                this.currentConstant = Number( packetData.attributes.sideBetConstant );
            }

            this.enforceMaxPaylines = ( Number( packetData.attributes.enforceMaxPaylines ) !== 0 );
            this.tieToCoinsPerPayline = ( Number( packetData.attributes.tieToCoinsPerPayline ) !== 0 );
            this.tieToNumPaylines = ( Number( packetData.attributes.tieToNumPaylines ) !== 0 );
            this.tieToChipSize = ( Number( packetData.attributes.tieToChipSize ) !== 0 );

            if ( Utilities.exists( packetData.attributes.maxSideBet ) ) {
                this.maxSideBet = Number( packetData.attributes.maxSideBet );
            }
        }

        /**
         * Calculate the side bet based on the current bet and the constant
         * @param bet Current bet
         * @param constant The side bet constant
         */
        public calculateActualSideBet( bet: Zen.Slots.IBetData, constant: number ): number {
            let sideBet: number = constant;

            if ( sideBet !== 0 ) {
                if ( this.tieToCoinsPerPayline ) {
                    sideBet *= bet.numCoins;
                }
                if ( this.tieToNumPaylines ) {
                    sideBet *= bet.paylineCost;
                }
                if ( this.tieToChipSize ) {
                    sideBet *= bet.coinSize;
                }
            }

            return sideBet;
        }

        /**
         * Calculate the side bet constant based on the current bet and the current side bet
         * @param bet Current bet
         * @param sideBet The side bet
         */
        public calculateConstant( bet: Zen.Slots.IBetData, sideBet: number ): number {
            let constant: number = sideBet;

            if ( constant !== 0 ) {
                if ( this.tieToCoinsPerPayline ) {
                    constant /= bet.numCoins;
                }
                if ( this.tieToNumPaylines ) {
                    constant /= bet.paylineCost;
                }
                if ( this.tieToChipSize ) {
                    constant /= bet.coinSize;
                }

                if ( this.constantList && ( this.constantList.indexOf( constant ) < 0 ) ) {
                    throw new Error( "ASFSideBetSettings.calculateConstant: Invalid side bet constant = " + String( constant ) );
                }
            }

            return constant;
        }

        /**
         * Get an array of all the available side bet values
         * @param bet The current bet
         */
        public getAvailableSideBets( bet: Zen.Slots.IBetData ): number[] {
            let list: number[] = [];
            for ( let constant of this.constantList ) {
                list.push( this.calculateActualSideBet( bet, constant ) );
            }
            list.sort();
            return list;
        }

        /**
         * Recalculate the side bet based on that the side bet constant was in an old bet
         * @param oldBet The old bet
         * @param newBet The new bet
         */
        public recalculateSideBet( oldBet: Zen.Slots.IBetData, newBet: Zen.Slots.IBetData ): number {
            let constant = this.calculateConstant( oldBet, oldBet.sideBet );
            return this.calculateActualSideBet( newBet, constant );
        }
    }
}