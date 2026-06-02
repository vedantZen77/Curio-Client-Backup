/// <reference path="ASFWinSequenceConfiguration.ts" />
/// <reference path="ASFGameStateDefinition.ts" />
/// <reference path="../enums/ASFWinDirection.ts" />
/// <reference path="../enums/ASFGameType.ts" />

module Zen.GameServiceAdapter {

    /**
     * Collection of configuration options for a reel set adapter
     */
    export class ASFReelConfiguration {

        /**
         * The unique ID of the reel. Based on the reel set and the reel index
         */
        public id: string;

        /**
         * The array of symbols that make up the reel
         */
        public reelStrip: string[];

        /**
         * The reel bias, to adjust the landing position from the packet to the top of the reel
         */
        public bias: number = 0;

        /**
         * Populate this container with a configuration provided as a JSON object
         * @param json The JSON configuration
         */
        public configureFromJSON( config: ASFConfiguration, id: string, json: any ): void {
            this.id = id;
            // console.log("ASFReelConfiguration.configureFromJSON json - ", json);

            if ( json.reelStrip !== undefined ) {
                let reelStrip = String( json.reelStrip );
                // removeIf( releaseBuild )
                if ( reelStrip.substr( 0, 1 ) !== "^" ) {
                    reelStrip = "^" + ASFCrypt.encrypt( reelStrip, config.gameName + id );
                    // console.log(`ASFReelConfiguration.configureFromJSON reelStrip id ${id} - `, reelStrip);
                    zenDiagnostics.debug( { id, reelStrip } );
                }
                // endRemoveIf( releaseBuild )

                if ( reelStrip.substr( 0, 1 ) === "^" ) {
                    // console.log("ASFReelConfiguration.configureFromJSON reelStrip with ^ - ", reelStrip);
                    reelStrip = ASFCrypt.decrypt( reelStrip.substr( 1 ), config.gameName + id );

                    // console.log("--------------------------------");
                    // console.log("Reel strip - ", reelStrip);
                    // console.log("Config gamename with id - ", config.gameName + id);
                    // console.log("--------------------------------");

                    let symbolArray = StringUtilities.numberArray( reelStrip );
                    // console.log("Symbol Array - ", symbolArray)

                    this.reelStrip = [];
                    for ( let symbolId of symbolArray ) {
                        this.reelStrip.push( config.symbols[symbolId] );
                    }
                    // console.log("Reel strip generated - ", reelStrip)
                } else {
                    throw new Error( "ASFReelConfiguration : Invalid reel information" );
                }
            }

            if ( Utilities.exists( json.bias ) ) {
                this.bias = Number( json.bias );
            }
        }
    }
}