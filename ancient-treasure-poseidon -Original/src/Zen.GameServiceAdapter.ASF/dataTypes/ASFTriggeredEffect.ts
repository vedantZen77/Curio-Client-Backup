module Zen.GameServiceAdapter {

    /**
     * Represents a trigger effect (such as an additional win), as provided by the game service adapter.
     * This could have any number of different definitions; it's up to the game to interpret it
     */
    export class ASFTriggeredEffect implements Zen.Slots.ITriggeredEffect {

        /**
         * The ID of the trigger effect
         */
        public id: string;

        /**
         * The type of the trigger effect
         */
        public type: string;

        /**
         * (Optional) The win amount of the effect
         */
        public winAmount?: number;

        /**
         * (Optional) The number of times this effect is applied
         */
        public numTimesApplied?: number;

        /**
         * (Optional) The number of free spins added
         */
        public freeSpinNum?: number;

        /**
         * Any meta data provided as part of the triggered effect.
         * 
         * This is likely VERY game specific.
         */
        public metaData?: any;

        /**
         * Parse the packet data
         * @param config The ASF configuration
         * @param packetData The raw packet data
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            this.id = String( packetData.attributes.id );

            if ( Utilities.exists( packetData.attributes.type ) ) {
                this.type = String( packetData.attributes.type );
            }

            if ( Utilities.exists( packetData.attributes.win ) ) {
                this.winAmount = Number( packetData.attributes.win );
            }

            if ( Utilities.exists( packetData.attributes.numTimesApplied ) ) {
                this.numTimesApplied = Number( packetData.attributes.numTimesApplied );
            }

            if ( Utilities.exists( packetData.attributes.freeSpinNum ) ) {
                this.freeSpinNum = Number( packetData.attributes.freeSpinNum );
            }

            // Clone any metadata we haven't identified
            const ignoreKeys: string[] = ["attributes", "TriggerCondition", "TriggeredEffect"];
            for ( let key of Object.keys( packetData ) ) {
                if ( ignoreKeys.indexOf( key ) >= 0 ) {
                    continue;
                }

                // Safety precaution
                try {
                    let keyData = JSON.parse( JSON.stringify( packetData[key] ) );

                    if ( this.metaData === undefined ) {
                        this.metaData = {};
                    }
                    this.metaData[key] = keyData;
                } catch ( e ) {
                    zenDiagnostics.warn( e );
                }
            }
        }
    }
}
