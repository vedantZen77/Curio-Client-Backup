/// <reference path="ASFReelConfiguration.ts" />

module Zen.GameServiceAdapter {

    /**
     * Collection of configuration options for a reel set adapter
     */
    export class ASFReelSetConfiguration {

        /**
         * The name of the reel strip
         */
        public name: string;

        /**
         * The array of reel strips that make up this reel set
         */
        public reels: ASFReelConfiguration[];

        /**
         * Populate this container with a configuration provided as a JSON object
         * @param json The JSON configuration
         */
        public configureFromJSON( config: ASFConfiguration, json: any ): void {

            if ( Utilities.exists( json.reels ) ) {
                this.name = String( json.name );
            }

            if ( Utilities.exists( json.reels ) ) {
                this.reels = [];
                for ( let i = 1; i <= json.reels.length; i++ ) {
                    let reelConfig = new ASFReelConfiguration();
                    // console.log("ASFReelSetConfiguration.configureFromJSON reelConfig - ", reelConfig);
                    reelConfig.configureFromJSON( config, this.name + "_" + String( i ), json.reels[i - 1] );
                    this.reels.push( reelConfig );
                }
            }
        }

        /**
         * Returns a raw dictionary of all the reel strips in this reel set
         */
        public getAllReels(): Dictionary<string[]> {
            if ( this.reels !== undefined ) {
                let result: Dictionary<string[]> = {};
                for ( let reel of this.reels ) {
                    result[reel.id] = reel.reelStrip;
                }
                return result;
            }
            return undefined;
        }
    }
}