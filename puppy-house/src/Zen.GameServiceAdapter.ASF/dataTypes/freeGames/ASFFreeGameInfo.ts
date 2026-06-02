/// <reference path="../../enums/ASFCreditType.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for a free game offer
     */
    export class ASFFreeGameInfo implements Zen.Slots.IFreeGameInfo {

        /**
         * The offer ID of the free game offer
         */
        protected _offerId: string;

        /**
         * The instance ID of the free game offer
         */
        protected _instanceId: string;

        /**
         * The first "name" field
         */
        public name1: string;

        /**
         * The second "name" field
         */
        public name2: string;

        /**
         * The offer's end date, in server time
         */
        public endDate: string;

        /**
         * The total win amount (in cents) in this offer (excluding any progressive winnings)
         */
        public sumWinnings: number;

        /**
         * (Optional) The total direct-to-cash progressive winnings (in cents) in this offer
         */
        public progSumWinnings?: number;

        /**
         * The offer's credit type; whether it's applied to Bonus or Cash balance
         */
        public creditType: string;

        /**
         * The offer's max cost
         */
        public maxCost: number;

        /**
         * The number of free games remaining
         */
        public gamesRemaining: number;

        /**
         * The number of free games played so far
         */
        public gamesPlayed: number;

        /**
         * The number of free games awarded
         */
        public gamesAwarded: number;

        /**
         * Whether the offer has been explicitly discarded by the player
         */
        public isDiscarded: boolean;

        /**
         * Whether the offer has expired
         */
        public isExpired: boolean;

        /**
         * Whether the offer is completed
         */
        public isCompleted: boolean;

        /**
         * The complete id of the offer (offerId & instanceId)
         */
        public get id(): string {
            return this._offerId + "-" + this._instanceId;
        }

        /**
         * Returns the offer's bet settings in an "IBetData" container
         */
        public get bet(): Zen.Slots.IBetData {
            return ASFClient.getBetSettings( this.id );
        }

        /**
         * Parse a raw packet
         * @param packetData The raw packet data
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            this._offerId = String( packetData.attributes.offerId );
            this._instanceId = String( packetData.attributes.instanceId );

            this.sumWinnings = parseInt( packetData.attributes.sumWinnings, 10 );
            this.gamesRemaining = parseInt( packetData.attributes.gamesRemaining, 10 );
            this.gamesPlayed = parseInt( packetData.attributes.gamesPlayed, 10 );

            if ( Utilities.exists( packetData.attributes.progSumWinnings ) ) {
                this.progSumWinnings = parseInt( packetData.attributes.progSumWinnings, 10 );
            }

            if ( Utilities.exists( packetData.attributes.gamesAwarded ) ) {
                this.gamesAwarded = parseInt( packetData.attributes.gamesAwarded, 10 );
            } else {
                this.gamesAwarded = this.gamesPlayed + this.gamesRemaining;
            }

            if ( Utilities.exists( packetData.attributes.name1 ) ) {
                this.name1 = String( packetData.attributes.name1 );
            }
            if ( Utilities.exists( packetData.attributes.name2 ) ) {
                this.name2 = String( packetData.attributes.name2 );
            }
            if ( Utilities.exists( packetData.attributes.endDate ) ) {
                this.endDate = String( packetData.attributes.endDate );
            }

            if ( Utilities.exists( packetData.attributes.maxCost ) ) {
                this.maxCost = parseInt( packetData.attributes.maxCost, 10 );
            }

            if ( !isNaN( packetData.attributes.creditType ) ) {
                switch ( Number( packetData.attributes.creditType ) ) {
                    case 0:
                        this.creditType = ASFCreditType.CREDITS;
                        break;
                    case 1:
                        this.creditType = ASFCreditType.BONUS;
                        break;
                }
            }

            if ( Utilities.exists( packetData.DefaultBet ) ) {
                let bet = new ASFBet();
                bet.coinSize = parseInt( packetData.DefaultBet.attributes.chipSize, 10 );
                bet.numCoins = parseInt( packetData.DefaultBet.attributes.coins, 10 );
                if ( Utilities.exists( packetData.DefaultBet.attributes.sideBet ) ) {
                    bet.sideBet = parseInt( packetData.DefaultBet.attributes.sideBet, 10 );
                } else {
                    bet.sideBet = 0;
                }
                bet.paylines = parseInt( packetData.DefaultBet.attributes.lines, 10 );
                bet.paylineCost = ( ( config.paylineCost !== undefined ) ? config.paylineCost : bet.paylines );

                ASFClient.setBetSettings( this.id, bet );
            }

            this.isDiscarded = false;
            this.isExpired = false;
            this.isCompleted = ( this.gamesRemaining <= 0 );
        }
    }
}