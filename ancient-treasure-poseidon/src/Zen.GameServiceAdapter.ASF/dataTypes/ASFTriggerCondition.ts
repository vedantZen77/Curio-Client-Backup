/// <reference path="ASFTriggeredEffect.ts" />

module Zen.GameServiceAdapter {

    /**
     * Represents a trigger condition and a collection of child effects, as provided by the game service adapter.
     * This could have any number of different definitions; it's up to the game to interpret it
     *
     * Derived from ITriggerEffect because conditions could be nested
     */
    export class ASFTriggerCondition implements Zen.Slots.ITriggerCondition {

        /**
         * The ID of the trigger effect
         */
        public id: string;

        /**
         * The type of the trigger effect
         */
        public type: string;

        /**
         * Array of child trigger conditions
         */
        public conditions: ASFTriggerCondition[];

        /**
         * Array of triggered effects for this condition.
         * Generally there should be only one, but you never know.
         */
        public effects: ASFTriggeredEffect[];

        /**
         * Any meta data provided as part of the trigger condition.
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

            if ( Utilities.exists( packetData.TriggerCondition ) ) {
                if ( packetData.TriggerCondition.length === undefined ) {
                    packetData.TriggerCondition = [packetData.TriggerCondition];
                }

                this.conditions = [];
                for ( let node of packetData.TriggerCondition ) {
                    let child = new ASFTriggerCondition();
                    child.parse( config, node );
                    this.conditions.push( child );
                }
            }

            if ( Utilities.exists( packetData.TriggeredEffect ) ) {
                if ( packetData.TriggeredEffect.length === undefined ) {
                    packetData.TriggeredEffect = [packetData.TriggeredEffect];
                }

                this.effects = [];
                for ( let node of packetData.TriggeredEffect ) {
                    let child = new ASFTriggeredEffect();
                    child.parse( config, node );
                    this.effects.push( child );
                }
            }

            // Clone any metadata we haven't identified
            const ignoreKeys: string[] = ["attributes", "TriggerCondition", "TriggeredEffect", "#text"];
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
