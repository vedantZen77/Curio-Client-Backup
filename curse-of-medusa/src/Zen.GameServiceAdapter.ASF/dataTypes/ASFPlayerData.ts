/// <reference path="../interface/IASFDataContainer.ts" />
/// <reference path="../enums/ASFCollections.ts" />
/// <reference path="../enums/ASFCurrencyType.ts" />
/// <reference path="../enums/ASFUserType.ts" />

module Zen.GameServiceAdapter {

    /**
     * Collection of player data parsed from an ASF packet
     */
    export class ASFPlayerData implements IASFDataContainer {

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.PLAYER_DATA;

        /**
         * The user's UserID
         */
        public userId: string;

        /**
         * The user's current balance (in cents)
         */
        public balance: number;

        /**
         * The user's balance that was cashed in due to an overflow (in cents)
         */
        public autoCashedInBalance: number;

        /**
         * The user's loyalty balance
         */
        public loyaltyBalance: number;

        /**
         * The type of user
         */
        public type: ASFUserType;

        /**
         * The total win (running total in a feature)
         */
        public totalWin: number;

        /**
         * The user's current currency type
         */
        public currency: ASFCurrencyType;

        /**
         * Flag for whether the user has played before or not
         */
        public hasPlayedBefore: boolean;

        /**
         * The last request's transaction ID
         */
        public transNumber: number;

        /**
         * Parse the packet data
         * @param config The ASF configuration
         * @param packetData The raw packet data
         * @param isRefreshPacket TRUE if the packet received is a "refresh" packet
         * @param previousPlayerData The previous player data structure
         */
        public parse( config: ASFConfiguration, packetData: any, isRefreshPacket: boolean, previousPlayerData?: ASFPlayerData ): void {
            this.balance = parseInt( packetData.attributes.balance, 10 );
            this.totalWin = parseInt( packetData.attributes.totalWin, 10 );

            if ( Utilities.exists( packetData.attributes.autoCashedIn ) ) {
                this.autoCashedInBalance = parseInt( packetData.attributes.autoCashedIn, 10 );
            } else {
                this.autoCashedInBalance = 0;
            }

            if ( Utilities.exists( packetData.attributes.loyaltyBalance ) ) {
                this.loyaltyBalance = parseInt( packetData.attributes.loyaltyBalance, 10 );
            } else if ( Utilities.exists( packetData.attributes.loyalty ) ) { // Anvil
                this.loyaltyBalance = parseInt( packetData.attributes.loyalty, 10 );
            }

            if ( Utilities.exists( packetData.attributes.transNumber ) ) {
                this.transNumber = parseInt( packetData.attributes.transNumber, 10 );
            }

            if ( isRefreshPacket ) {
                if ( Utilities.exists( packetData.attributes.userID ) ) {
                    this.userId = String( packetData.attributes.userID );
                } else if ( Utilities.exists( packetData.attributes.userId ) ) { // Anvil
                    this.userId = String( packetData.attributes.userId );
                }

                this.type = ( parseInt( packetData.attributes.type, 10 ) as ASFUserType );

                if ( Utilities.exists( packetData.attributes.currency ) ) {
                    this.currency = ( parseInt( packetData.attributes.currency, 10 ) as ASFCurrencyType );
                } else if ( Utilities.exists( packetData.attributes.currencyId ) ) { // Anvil
                    this.currency = ( parseInt( packetData.attributes.currencyId, 10 ) as ASFCurrencyType );
                } else {
                    this.currency = ASFCurrencyType.US_DOLLAR;
                }

                if ( Utilities.exists( packetData.attributes.hasPlayedBefore ) ) {
                    this.hasPlayedBefore = ( parseInt( packetData.attributes.hasPlayedBefore, 10 ) !== 0 );
                } else if ( Utilities.exists( this.transNumber ) ) {
                    this.hasPlayedBefore = ( this.transNumber > 0 );
                }
            } else if ( previousPlayerData ) {
                this.userId = previousPlayerData.userId;
                this.type = previousPlayerData.type;
                this.currency = previousPlayerData.currency;
                this.hasPlayedBefore = true;
            }
        }
    }
}