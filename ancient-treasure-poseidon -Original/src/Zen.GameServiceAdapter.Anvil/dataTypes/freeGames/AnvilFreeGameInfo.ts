module Zen.GameServiceAdapter {

    /**
     * Container for a free game offer
     */
    export class AnvilFreeGameInfo extends ASFFreeGameInfo {
       // Supports both 'MM/DD/YYYY HH:MM:SS AM' and 'YYYY-MM-DD HH:MM:SSZ' formats.
       private _expiryDateRegex = new RegExp( /(\d+)[/-](\d+)[/-](\d+) (\d+):(\d+)/g );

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

            if ( Utilities.exists( packetData.attributes.gamesAwarded ) ) {
                this.gamesAwarded = parseInt( packetData.attributes.gamesAwarded, 10 );
            } else {
                this.gamesAwarded = this.gamesPlayed + this.gamesRemaining;
            }

            if ( Utilities.exists( packetData.attributes.name0 ) ) {
                this.name1 = String( packetData.attributes.name0 );
            }
            if ( Utilities.exists( packetData.attributes.name1 ) ) {
                this.name2 = String( packetData.attributes.name1 );
            }
            if ( Utilities.exists( packetData.attributes.endDate ) ) {
                this.endDate = this.parseExpiryDate( packetData.attributes.endDate );
            }

            if ( Utilities.exists( packetData.attributes.maxCost ) ) {
                this.maxCost = parseInt( packetData.attributes.maxCost, 10 );
            }

            switch ( String( packetData.attributes.creditType ) ) {
                case "0":
                    this.creditType = ASFCreditType.CREDITS;
                    break;
                case "1":
                    this.creditType = ASFCreditType.BONUS;
                    break;
            }

            if ( Utilities.exists( packetData.DefaultBet ) ) {
                let bet = new ASFBet();
                bet.coinSize = parseInt( packetData.DefaultBet.attributes.chipSize, 10 );
                bet.numCoins = parseInt( packetData.DefaultBet.attributes.numChips, 10 );

                if ( Utilities.exists( packetData.DefaultBet.attributes.sideBet ) ) {
                    bet.sideBet = parseInt( packetData.DefaultBet.attributes.sideBet, 10 );
                } else {
                    bet.sideBet = 0;
                }

                if ( Utilities.exists( packetData.DefaultBet.attributes.activePaylines ) ) {
                    bet.paylines = String( packetData.DefaultBet.attributes.activePaylines ).split( "," ).length;
                } else {
                    bet.paylines = config.paylines;
                }

                bet.paylineCost = ( ( config.paylineCost !== undefined ) ? config.paylineCost : bet.paylines );

                ASFClient.setBetSettings( this.id, bet );
            }

            this.isDiscarded = false;
            this.isExpired = false;
            this.isCompleted = ( this.gamesRemaining <= 0 );
        }
       
        /**
         * Parses a Quantum date string into a date object.
         *
         * @param dateString The date string to parse.
         */
        private parseExpiryDate( dateString: string ): string {
            const dateParts = this._expiryDateRegex.exec( dateString ) ?? undefined;

            // The results of a regex search are an array containing the following (in
            // order of appearance):
            //  1) The entire matched portion of the string.
            //  2) The capture groups, in order of appearance within the string.
            //  3) Additional match data, such as the match index and input.
            //
            // In our case, the first element will be the entire match, which we don't
            // need, followed by the six matched capture groups representing the six
            // portions of the date (year, month, date, hour, minute, and second).

            const year = Number( dateParts[1] );
            const monthIndex = Number( dateParts[2] ) - 1;
            const date = Number( dateParts[3] );

            const hours = Number( dateParts[4] );
            const minutes = Number( dateParts[5] );
            const seconds = 0;

            const expiryDate = new Date( year, monthIndex, date, hours, minutes, seconds );

            // `getTimezoneOffset` returns the time difference in minutes of UTC
            // relative to the current time zone . Multiply by 60 (seconds per minute)
            // and 1000 (milliseconds per second), and subtract from the UTC time
            // to get the local time.
            const utcTimezoneOffset = expiryDate.getTimezoneOffset() * 60000;
            return new Date( expiryDate.getTime() - utcTimezoneOffset ).toLocaleString();
        }
    }
}