module Zen.GameServiceAdapter {

    /**
     * Container for a progressive jackpot win
     */
    export class ASFProgressiveWin implements Zen.Slots.IProgressiveWin {

        /**
         * The jackpot's unique ID. This should never change.
         */
        public uniqueId: string;

        /**
         * The jackpot's award ID. This changes every time the jackpot is awarded.
         */
        public jackpotNumber: string;

        /**
         * The amount won
         */
        public winAmount: number;

        /**
         * Not entirely sure what this means... yet...
         */
        public isCurrent: boolean;

        /**
         * Parses the packet data
         * @param config the ASF configuration
         * @param packetData The packet data
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            this.uniqueId = String( packetData.attributes.gamePayId );

            this.jackpotNumber = String( packetData.attributes.jackpotNumber );

            // Try to find a win value from the 2 possible formats.
            if ( Utilities.exists( packetData.attributes.jackpotAmount ) ) {
                this.winAmount = Number( packetData.attributes.jackpotAmount );
            } else if ( Utilities.exists( packetData.attributes.win ) ) {
                this.winAmount = Number( packetData.attributes.win );
            } else {
                zenDiagnostics.error( "Could not find a valid win field for progressive jackpot!", packetData );
            }

            // Try to determine whether this is the current pot, from the 2 possible formats.
            if ( Utilities.exists( packetData.attributes.isCurrent ) ) {
                const numericalBoolean: number = Number( packetData.attributes.isCurrent );
                if ( !isNaN( numericalBoolean ) ) {
                    this.isCurrent = ( numericalBoolean !== 0 );
                } else {
                    const stringBoolean: string = String( packetData.attributes.isCurrent ).toLowerCase();
                    this.isCurrent = stringBoolean === "true";
                }
            }
        }
    }
}