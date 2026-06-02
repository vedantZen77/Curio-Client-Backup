/// <reference path="../enums/ASFWinSequenceType.ts" />
/// <reference path="../enums/ASFWinDirection.ts" />

module Zen.GameServiceAdapter {

    /**
     * Definition for a single win sequence, as defined within the ASF game definition
     */
    export class ASFWinSequenceConfiguration {

        /**
         * The unique ID of the win sequence
         */
        public id: string;

        /**
         * The list of symbols that are acceptable for this win sequence
         */
        public symbols: string[];

        /**
         * The direction of the win sequence ("leftToRight", "rightToLeft" or "scatter")
         */
        public direction: ASFWinDirection;

        /**
         * The type of feature this win sequence can trigger
         */
        public featureType: string;

        /**
         * The number of symbols that make up this win sequence
         */
        public symbolLength: number;

        /**
         * Additional meta data for the win sequence; game specific
         */
        public metaData: any;

        /**
         * (Optional) Array of game states where this sequence is relevant. If not provided, sequence is not returned
         * to game client
         */
        public gameStates?: string[];

        /**
         * The type category of this win sequence. If not provided, defaults to STANDARD
         */
        public sequenceType: ASFWinSequenceType = ASFWinSequenceType.UNKNOWN;

        /**
         * Populate this structure based on a JSON configuration
         * @param id The unique ID of the win sequence (provided as a parameter because it's external to the actual config)
         * @param json The JSON configuration
         */
        public configureFromJSON( id: string, json: any ): void {

            this.id = id;

            if ( Utilities.exists( json.symbols ) ) {
                this.symbols = json.symbols;
            }

            switch ( json.direction ) {
                case ASFWinDirection.LEFT_TO_RIGHT:
                    this.direction = ASFWinDirection.LEFT_TO_RIGHT;
                    break;
                case ASFWinDirection.RIGHT_TO_LEFT:
                    this.direction = ASFWinDirection.RIGHT_TO_LEFT;
                    break;
                case ASFWinDirection.SCATTER:
                    this.direction = ASFWinDirection.SCATTER;
                    break;
                case ASFWinDirection.UNORDERED:
                    this.direction = ASFWinDirection.UNORDERED;
                    break;
                default:
                    throw new Error( "ASFWinSequenceConfiguration.configureFromJSON: Unknown direction - " + String( json.direction ) );
            }

            if ( Utilities.exists( json.featureType ) ) {
                this.featureType = json.featureType;
            }

            if ( Utilities.exists( json.symbolLength ) ) {
                this.symbolLength = Number( json.symbolLength );
            }

            if ( Utilities.exists( json.metaData ) ) {
                this.metaData = json.metaData;
            }

            if ( Utilities.exists( json.gameStates ) ) {
                this.gameStates = json.gameStates;
            }

            if ( Utilities.exists( json.sequenceType ) ) {
                this.sequenceType = ( String( json.sequenceType ) as ASFWinSequenceType );
            }
        }
    }
}