/// <reference path="../interfaces/IMenuItem.ts" />

module Zen.CasinoSystemAdapter {

    /**
     * Container for the initialization parameters and configurations provided by
     * Titan as part of the "startMethod" call.
     */
    export class TitanConfiguration {

        /**
         * The Titan API interface
         */
        public gameApi: any;

        /**
         * The "Assets" parameter provided by V
         */
        public assets: any;

        /**
         * Initialize the configuration
         */
        public constructor( gameApi: any ) {
            this.gameApi = gameApi;
        }
    }
}
