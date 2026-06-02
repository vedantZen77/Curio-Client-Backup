module Zen.GameServiceAdapter {

    /**
     * Configuration of default reel positions, for cases when that information isn not available in the packet
     */
    export class ASFDefaultStateConfig {

        /**
         * The indexes of the reel stops
         */
        public reelStops?: number[];

        /**
         * Array of symbol IDs that make up the vis area
         */
        public symbolList?: string[];

        /**
         * The current reel set
         */
        public reelSet?: string;
    }
}