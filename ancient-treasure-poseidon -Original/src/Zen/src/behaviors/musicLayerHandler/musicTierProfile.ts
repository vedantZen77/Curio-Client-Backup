module Zen {

    /**
     * Describes what group of tiers the handler should used based on a conditional
     */
    export class MusicTierProfile {
        /**
         * The conditions under which to use this tier profile
         */
        public triggerConditional: IConditional;

        /**
         * The list of tiers associated with this profile
         */
        public tierNames: string[];

        /**
         * Builds the tier profile from config
         * @param conditionalDefinition The conditional definiton that triggers this profile
         * @param tiers the names of tiers associated with this profile
         */
        public constructor( conditionalDefinition: IConditionalDefinition, tiers: string[] ) {
            this.triggerConditional = new Conditional( conditionalDefinition );
            this.tierNames = tiers.slice();
        }
    }
}