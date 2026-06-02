/// <reference path="TitanConfiguration.ts" />
/// <reference path="TitanClient.ts" />
/// <reference path="TitanCommon.ts" />

module Zen.CasinoSystemAdapter {

    /**
     * Async loading mechanism for V initialization
     */
    export class TitanAsyncLoader {

        private static _gameApi: any;
        private static _isClientLoaded: boolean = false;

        /**
         * Initializes the async loader
         */
        public static launchGame( gameApi: any ): void {
            if ( !TitanAsyncLoader._isClientLoaded ) {
                TitanAsyncLoader._gameApi = gameApi;
                TitanAsyncLoader._isClientLoaded = true;

                let config = new Zen.CasinoSystemAdapter.TitanConfiguration( TitanAsyncLoader._gameApi );

                Zen.ClientManager.registerClient( new Zen.CasinoSystemAdapter.TitanClient( config ) );
            }
        }
    }
}