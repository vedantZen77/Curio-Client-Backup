/// <reference path="ASFTriggerCondition.ts" />
/// <reference path="ASFTriggeredEffect.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for a triggered conditions
     */
    export class ASFTriggerConditionCollection implements IASFDataContainer {
        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.TRIGGER_CONDITIONS;

        /**
         * Array of triggered conditions and effects
         */
        public conditions: ASFTriggerCondition[];

        /**
         * Parses the packet data
         * @param config the ASF configuration
         * @param packetData The packet data
         */
        public parse( config: ASFConfiguration, packetData: any ): void {

            if (
                Utilities.exists( packetData.Response ) &&
                Utilities.exists( packetData.Response.TriggerConditions ) &&
                Utilities.exists( packetData.Response.TriggerConditions.TriggerCondition )
            ) {
                if ( packetData.Response.TriggerConditions.TriggerCondition.length === undefined ) {
                    packetData.Response.TriggerConditions.TriggerCondition = [packetData.Response.TriggerConditions.TriggerCondition];
                }

                this.conditions = [];
                for ( let node of packetData.Response.TriggerConditions.TriggerCondition ) {
                    let condition = new ASFTriggerCondition();
                    condition.parse( config, node );
                    this.conditions.push( condition );
                }
            }
        }
    }
}
