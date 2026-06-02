module Zen.GameServiceAdapter {

    /**
     * Feature info about the Megaways mechanic.
     */
    export interface IMegawaysInfo {

        /**
         * The width and height of the main view. Some games will contain extra symbols pertaining to bonus
         * reels so cascades shouldn't be calculated as if those reels are part of the view.
         */
        mainVisSize: {

            /**
             * The width of the main view.
             */
            x: number;

            /**
             * The height of the main view.
             */
            y: number;

            /**
             * The sizes of the extensions to the height of each reel caused by the bonus reel(s).
             */
            bonusReelHeightExtentions: number[];
        };

        /**
         * Defines the bounds of the symbol indices which represent the bonus reel(s) for this game.
         * Bonus reels traditionally spin and cascade horizontally and act as a vertical extension for all but the outermost reels.
         * 
         * May not exist as not all megaway games have bonus reels.
         */
        bonusReels: {

            /**
             * The index of the first symbol in the symbolList which is part of the bonus reel's symbols.
             */
            startIndex: number,

            /**
             * The index of the last symbol in the symbolList which is part of the bonus reel's symbols.
             */
            endIndex: number
        }[];
    }
}