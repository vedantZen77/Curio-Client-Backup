/// <reference path="../../enums/ASFCollections.ts" />

module Zen.GameServiceAdapter {

    /**
     * A collection of miscellaneous data that may appear in the packet but isn't clearly
     * defined, so it can be accessed without being strong typed and interpreted by game
     * level code.
     * 
     * The nature of this data is *extremely* ASF specific
     */
    export class ASFMiscellaneousCollection implements ICollectionObject {
        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.MISCELLANEOUS;

        /**
         * Collection of generic data provided by ASF. This can change per game.
         */
        public data: Dictionary<any> = {};

        /**
         * Parse the extended spin style data
         * @param packetData The data from the packet
         */
        public parse( config: ASFConfiguration, packetData: any ): void {

            // FSReTriggeringVisArea ... Honestly don't know what this is
            if (
                Zen.Utilities.exists( packetData.Slot ) &&
                Zen.Utilities.exists( packetData.Slot.FSReTriggeringVisArea ) &&
                Zen.Utilities.exists( packetData.Slot.FSReTriggeringVisArea.VisArea )
            ) {
                let visArea = new ASFVisibleArea();
                visArea.parse( config, packetData.Slot.FSReTriggeringVisArea.VisArea );
                this.data["FSReTriggeringVisArea"] = visArea;
            }
        }
    }
}