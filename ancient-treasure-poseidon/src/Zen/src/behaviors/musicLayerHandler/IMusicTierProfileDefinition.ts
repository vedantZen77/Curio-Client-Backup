module Zen {
    /**
     * Configuration object that represents tier profile information about what conditions will allow for a group of given tiers.
     * These are checked in the order they are defined!
     */
    export interface IMusicTierProfileDefinition {
        /**
         * An IConditionalDefinition that will be formed into a conditonal during initilization.
         * This decides if this profile should be triggered
         */
        triggerConditions: IConditionalDefinition;

        /**
         * List of tier names that are controlled by this profile
         */
        triggeredTiers: string[];
    }
}