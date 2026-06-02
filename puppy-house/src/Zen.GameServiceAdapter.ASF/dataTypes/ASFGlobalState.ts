/// <reference path="../interface/IASFDataContainer.ts" />
/// <reference path="../enums/ASFFrameworkState.ts" />

module Zen.GameServiceAdapter {

    /**
     * Contains any data global to ASF (such as the "framework state") that isn't covered in other collections
     */
    export class ASFGlobalState implements IASFDataContainer {

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.GLOBAL;

        /**
         * The ASF framework state
         */
        public frameworkState: ASFFrameworkState;

        /**
         * TRUE if the last major packet response was a refresh
         * @type {boolean}
         */
        public isRefresh: boolean = false;

        /**
         * The currently active game state
         */
        public activeGameState: ASFGameStateDefinition;

        /**
         * Parses the packet data
         * @param config the ASF configuration
         * @param packetData The packet data
         */
        public parse( config: ASFConfiguration, packetData: any ): void {

            if (
                Utilities.exists( packetData.Response ) &&
                Utilities.exists( packetData.Response.Framework )
            ) {
                this.frameworkState = parseInt( packetData.Response.Framework.attributes.state, 10 );
            }
        }
    }
}
