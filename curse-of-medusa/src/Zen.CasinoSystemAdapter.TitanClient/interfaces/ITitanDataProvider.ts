module Zen.CasinoSystemAdapter {

    /**
     * Titan interface for the viewport. No further documentation is provided
     */
    // tslint:disable: completed-docs naming-convention
    export interface ITitanDataProvider extends IDataProvider {

        /**
         * Called when the Titan Client adapter is registered
         */
        register(): void;
    }
}