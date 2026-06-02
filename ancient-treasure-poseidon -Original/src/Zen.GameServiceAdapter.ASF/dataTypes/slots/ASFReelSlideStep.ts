/// <reference path="ASFVisibleArea.ts" />
/// <reference path="winSequences/ASFBaseWinSequenceCollection.ts" />
/// <reference path="winSequences/ASFStandardWinSequenceCollection.ts" />
/// <reference path="winSequences/ASFCondensedWinSequenceCollection.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for an individual reel slide "step"
     */
    export class ASFReelSlideStep {

        /**
         * The step's unique ID
         */
        public stepId: string;

        /**
         * The multiplier applicable to the step
         */
        public multiplier: number;

        /**
         * The list of symbol positions that were destroyed
         */
        public dissolvedPositions: number[];

        /**
         * The vis area
         */
        public visArea: ASFVisibleArea;

        /**
         * The amount won in CREDITS
         */
        public winAmount: number = 0;

        /**
         * The collection of ALL win results (regular wins and triggers)
         */
        public wins: ASFBaseWinSequenceCollection;

        /**
         * Whether the sequence triggers a new feature
         */
        public isFeatureTrigger: boolean;

        /**
         * Number of free spins awarded in this step
         */
        public freeSpinsAwarded?: number;

        /**
         * Parse a raw packet
         * @param config The ASF configuration
         * @param bet The current bet
         * @param inFreeSpins TRUE if currently in free spins
         * @param packetData The raw packet data
         */
        public parse( config: ASFConfiguration, bet: ASFBet, inFreeSpins: boolean, packetData: any ): void {
            this.stepId = String( packetData.attributes.step );
            this.multiplier = parseInt( packetData.attributes.activeMultiplier, 10 );
            this.winAmount = parseInt( packetData.attributes.win, 10 );

            this.visArea = new ASFVisibleArea();
            this.visArea.parse( config, packetData.VisArea );

            if ( String( packetData.attributes.dissolvedVABoxes ) !== "" ) {
                let values = StringUtilities.numberArray( packetData.attributes.dissolvedVABoxes );

                this.dissolvedPositions = [];
                for ( let value of values ) {
                    this.dissolvedPositions.push( config.mapVisiblePosition( value ) );
                }
            }

            let standardWins: ASFStandardWinSequenceCollection;
            if ( packetData.Wins && packetData.Wins.Win ) {
                standardWins = new ASFStandardWinSequenceCollection();
                standardWins.parse( config, this.visArea, bet, inFreeSpins, packetData.Wins );
            }

            if ( config.useCondensedWins && packetData.CondensedWins && packetData.CondensedWins.Win ) {
                let condensedWins = new ASFCondensedWinSequenceCollection();
                condensedWins.parse( config, this.visArea, bet, inFreeSpins, packetData.CondensedWins );

                condensedWins.fillFromStandardWins( standardWins );

                this.wins = condensedWins;
            } else {
                this.wins = standardWins;
            }

            if ( this.wins && this.wins.isFeatureTrigger ) {
                this.isFeatureTrigger = true;
            }
        }
    }
}