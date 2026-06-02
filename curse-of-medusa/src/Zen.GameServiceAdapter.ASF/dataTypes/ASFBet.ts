module Zen.GameServiceAdapter {

    /**
     * Simplified collection of bet settings
     */
    export class ASFBet implements Zen.Slots.IBetData {

        /**
         * The set the defaults for the purchase options to undefined (none selected)
         */
        private _purchaseOptionIndex: number;

        /**
         * The active multiplier for the selected purchase option.  This multiplier is applied
         * to the normal bet settings to get the new bet displayed to the user.
         * ex). a 200 bet with a _purchaseOptionMultiplier of 1.5 would display a 300 bet to the user
         */
        private _purchaseOptionMultiplier: number = 1;

        /**
         * The offer ID associated with these bet settings
         */
        public offerId: string;

        /**
         * The coin size (in cents)
         */
        public coinSize: number;

        /**
         * The number of coins bet per line
         */
        public numCoins: number;

        /**
         * The number of active paylines
         */
        public paylines: number;

        /**
         * The cost of all the active paylines
         * This multiplied by the coin size and number of coins is your bet size
         */
        public paylineCost: number;

        /**
         * The side bet.
         */
        public sideBet: number = 0;

        /**
         * Gets the active purchase option index, or undefined if nothing active
         */
        public get purchaseOptionIndex(): number {
            return this._purchaseOptionIndex;
        }

        /**
         * Sets the active purchase option index, and adjusts the purchase option multiplier accordingly
         */
        public set purchaseOptionIndex( index: number ) {

            if ( Zen.Utilities.exists( index ) ) {

                const purchaseOptions = Zen.DataManager.getValue<Zen.Slots.IPurchaseOptionCollection>(
                    Zen.Slots.GameServiceData.PURCHASE_OPTION_COLLECTION );
                if ( !Zen.Utilities.exists( purchaseOptions ) ) {
                    throw new Error( "Trying to set a purchaseOptionIndex, but there are no available purchaseOptions" );
                }

                const activeOption = purchaseOptions.options[index];
                this._purchaseOptionMultiplier = activeOption.multiplier;
            } else {

                // no offer, so reset to the the default 1x
                this._purchaseOptionMultiplier = 1;
            }

            this._purchaseOptionIndex = index;
        }

        /**
         * Calculate the bet size
         * @returns The bet size
         */
        public get betSize(): number {
            return ( (
                this.coinSize *
                this.numCoins *
                ( ( this.paylineCost !== undefined ) ?
                    this.paylineCost :
                    this.paylines ) ) +
                this.sideBet ) *
                this._purchaseOptionMultiplier;
        }

        /**
         * Calculate the natural bet size. This excludes purchase option costs and side bet.
         * @returns The natural bet size.
         */
        public get naturalBetSize(): number {
            return (
                this.coinSize *
                this.numCoins *
                ( ( this.paylineCost !== undefined ) ?
                    this.paylineCost :
                    this.paylines ) );
        }

        /**
         * Create a copy of these bet settings
         * @returns The cloned bet settings
         */
        public clone(): ASFBet {
            let bet = new ASFBet();
            bet.offerId = this.offerId;
            bet.coinSize = this.coinSize;
            bet.numCoins = this.numCoins;
            bet.paylines = this.paylines;
            bet.paylineCost = this.paylineCost;
            bet.sideBet = this.sideBet;
            bet._purchaseOptionIndex = this._purchaseOptionIndex;
            bet._purchaseOptionMultiplier = this._purchaseOptionMultiplier;
            return bet;
        }

        /**
         * Determines equality between this ASFBet and the provided ASFBet
         * @param bet The ASFBet being checked against.
         * @returns True if the all properties match
         */
        public equals( bet: ASFBet ): boolean {

            // NOTE no need to compare the floating point _purchaseOptionMultiplier.
            // If the index is different, that will suffice
            return (
                Zen.Utilities.exists( bet ) &&
                bet.offerId === this.offerId &&
                bet.coinSize === this.coinSize &&
                bet.numCoins === this.numCoins &&
                bet.paylines === this.paylines &&
                bet.paylineCost === this.paylineCost &&
                bet.sideBet === this.sideBet &&
                bet._purchaseOptionIndex === this._purchaseOptionIndex );
        }
    }
}