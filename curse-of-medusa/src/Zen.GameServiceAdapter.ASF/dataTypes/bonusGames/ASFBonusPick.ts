/// <reference path="../../enums/ASFBonusPickType.ts" />
/// <reference path="ASFBonusPickResult.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for an individual pick in a bonus game
     */
    export class ASFBonusPick implements Zen.Slots.IBonusPick {

        /**
         * The item ID of the bonus game
         */
        public id: string;

        /**
         * Who picked this item
         */
        public pickedBy: Zen.Slots.BonusPickType;

        /**
         * Who picked this item, by level (not sure what that means)
         */
        public pickedByLevel: Zen.Slots.BonusPickType;

        /**
         * Array of results
         */
        public results: ASFBonusPickResult[];

        /**
         * Parse the packet data
         * @param config The ASF configuration
         * @param packetData The raw packet data
         */
        public parse( config: ASFConfiguration, packetData: any ): void {

            this.id = String( packetData.attributes.item );

            if ( Utilities.exists( packetData.attributes.pickedBy ) ) {
                let value = parseInt( packetData.attributes.pickedBy, 10 );
                switch ( value ) {
                    case ASFBonusPickType.GAME:
                        this.pickedBy = Zen.Slots.BonusPickType.GAME;
                        break;
                    case ASFBonusPickType.PLAYER:
                        this.pickedBy = Zen.Slots.BonusPickType.PLAYER;
                        break;
                    default:
                        zenDiagnostics.warn( "ASFBonusPick : Unknown pickedBy = " + String( value ) );
                        break;
                }
            }

            if ( Utilities.exists( packetData.attributes.pickedByLevel ) ) {
                let value = parseInt( packetData.attributes.pickedByLevel, 10 );
                switch ( value ) {
                    case ASFBonusPickType.GAME:
                        this.pickedByLevel = Zen.Slots.BonusPickType.GAME;
                        break;
                    case ASFBonusPickType.PLAYER:
                        this.pickedByLevel = Zen.Slots.BonusPickType.PLAYER;
                        break;
                    default:
                        zenDiagnostics.warn( "ASFBonusPick : Unknown pickedByLevel = " + String( value ) );
                        break;
                }
            }

            if ( Utilities.exists( packetData.Result ) ) {
                if ( packetData.Result.length === undefined ) {
                    packetData.Result = [packetData.Result];
                }

                this.results = [];
                for ( let resultItem of packetData.Result ) {
                    let result = new ASFBonusPickResult();
                    result.parse( config, resultItem );
                    this.results.push( result );
                }
            }
        }
    }
}