/// <reference path="../../enums/ASFCollections.ts" />

module Zen.GameServiceAdapter {

    /**
     * A collection of extended spin style information
     * 
     * This container is very ASF specific
     */
    export class ASFExtendedSpinStyleCollection implements ICollectionObject {
        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.EXTENDED_SPIN_STYLES;

        /**
         * Collection of extended spin style information. Generic since this can change per game.
         */
        public styleInfo: Dictionary<any> = {};

        /**
         * Parse the extended spin style data
         * @param packetData The slot data from the packet
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            this.styleInfo = {};

            if ( Zen.Utilities.exists( packetData ) && Zen.Utilities.exists( packetData.ExtendedSpinStyle ) ) {
                if ( packetData.ExtendedSpinStyle.length === undefined ) {
                    packetData.ExtendedSpinStyle = [packetData.ExtendedSpinStyle];
                }

                for ( let style of packetData.ExtendedSpinStyle ) {
                    let styleData: any = {};
                    let name = String( style.attributes.styleName );
                    for ( let key of Object.keys( style.attributes ) ) {
                        styleData[key] = String( style.attributes[key] );
                    }
                    this.styleInfo[name] = styleData;

                    if ( Zen.Utilities.exists( style.VisArea ) ) {
                        let visArea = new ASFVisibleArea();
                        visArea.parse( config, style.VisArea );

                        styleData["visArea"] = visArea;
                    }
                }
            }
        }
    }
}