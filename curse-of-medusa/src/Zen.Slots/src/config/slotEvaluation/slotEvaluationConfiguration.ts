/// <reference path="symbolEvaluationGroupConfiguration.ts" />

module Zen.Slots {

    /**
     * Container for configuration data necessary to evaluate slot results
     * 
     * Used by ReelBet, anticipation, etc.
     */
    export class SlotEvaluationConfiguration {

        /**
         * The name of the configuration file
         */
        public static readonly CONFIG_FILE: string = "slotEvalConfig.json";

        /**
         * The group definitions
         */
        public groups: Dictionary<SymbolEvaluationGroupConfiguration> = {};

        /**
         * Populates this container's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( Utilities.exists( jsonConfiguration.groups ) ) {
                for ( let id of Object.keys( jsonConfiguration.groups ) ) {
                    let group = new SymbolEvaluationGroupConfiguration();
                    group.id = id;
                    group.populateFromJson( jsonConfiguration.groups[id] );
                    this.groups[id] = group;
                }
            }
        }
    }
}